#!/usr/bin/env python3
"""Turn a Tally CSV export into draft story files.

Usage: python3 import_tally.py path/to/export.csv [--photos-root DIR]

For every row it:
  - skips rows that did not tick the sharing consent (nothing is made for them)
  - writes stories/<slug>.json with the raw answers, the photo list and an empty story
  - downloads the uploaded photos to photos/<slug>/ (Tally upload links expire, so do this soon)
  - prints a checklist of anything missing (name choice, guardian consent, photos, minors)
The story text (title, paras, pull_quote) is left empty: it is written from the answers
and approved by the customer before build.py is run. Re-running never overwrites a story file.
Columns are matched by keywords in the question label, so small wording changes are fine."""
import csv, json, os, re, sys, urllib.request, urllib.parse

here = os.path.dirname(os.path.abspath(__file__))

# role -> keywords that must all appear in the header (lowercase); first match wins
ROLES = [
    ('submitted_at', ['submitted at']),
    ('event_type',   ['kind of event']),
    ('consent',      ['may share my story']),
    ('guardian',     ['parent or legal guardian']),
    ('organiser',    ['organiser or company has approved']),
    ('partner',      ['partner and i both agree']),
    ('minors',       ['under 18 appear']),
    ('name_display', ['show your name']),
    ('name_display', ['name to appear']),
    ('keepsake',     ['digital keepsake']),
    ('whatsapp',     ['whatsapp']),
    ('whatsapp',     ['contact no']),
    ('email',        ['email']),
]
PHOTO_WORDS = ['upload']
SKIP_QUESTION = ('submission id', 'respondent id', 'submitted at')
NOTE_BASE = {
    'wedding':   'Thank you for letting us be part of your day. We kept your story just as you told it.',
    'corporate': 'Thank you for letting us be part of your event. We kept your story just as you told it.',
    'school':    'Thank you for letting us be part of your school day. We kept your story just as you told it.',
    'birthday':  'Thank you for letting us be part of the celebration. We kept your story just as you told it.',
    'family event': 'Thank you for letting us be part of your gathering. We kept your story just as you told it.',
}
NOTE_DEFAULT = 'Thank you for sharing your story with us. We kept it just as you told it.'
URL = re.compile(r'https?://[^\s,]+')

def is_extra(h):
    return h.rstrip().endswith('(Yes)') or h.rstrip().endswith('(No)')

def find(headers, kws):
    for i, h in enumerate(headers):
        if not is_extra(h) and all(k in h.lower() for k in kws):
            return i
    return None

def slugify(s):
    s = re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
    return s or 'story'

def truthy(v):
    return v.strip().lower() in ('true', 'yes', 'checked', '1', 'x') or (v.strip() != '' and v.strip().lower() not in ('false', 'no', '0'))

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    rows = list(csv.reader(open(args[0], encoding='utf-8-sig', newline='')))
    headers, rows = rows[0], rows[1:]
    idx = {}
    for role, kws in ROLES:
        i = find(headers, kws)
        if i is not None and role not in idx:
            idx[role] = i
    photo_cols = [i for i, h in enumerate(headers) if any(w in h.lower() for w in PHOTO_WORDS)]
    # Tally writes extra "<question> (Yes)" and "(No)" columns beside each checkbox; ignore them
    noise = {i for i, h in enumerate(headers) if is_extra(h) or h.lower().startswith('untitled checkboxes')}
    used = set(idx.values()) | set(photo_cols) | noise
    os.makedirs(os.path.join(here, 'stories'), exist_ok=True)
    made = 0
    for n, r in enumerate(rows, 1):
        g = lambda role: r[idx[role]].strip() if role in idx and idx[role] < len(r) else ''
        if 'consent' in idx and not truthy(g('consent')):
            print('row %d: no sharing consent, skipped' % n)
            continue
        # photos: any URLs in photo columns
        urls = []
        for i in photo_cols:
            if i < len(r):
                urls += URL.findall(r[i])
        # names: first answer whose header mentions a name, else the row number
        name = ''
        for i, h in enumerate(headers):
            if i not in noise and any(w in h.lower() for w in ('name', 'whose', 'call you')) and 'show your name' not in h.lower() and 'name to appear' not in h.lower() and i < len(r) and r[i].strip():
                name = r[i].strip(); break
        slug = slugify(name or ('story-%d' % n))
        path = os.path.join(here, 'stories', slug + '.json')
        if os.path.exists(path):
            print('row %d: %s already exists, left alone' % (n, slug))
            continue
        answers = [{'question': headers[i], 'answer': r[i].strip()} for i in range(len(headers))
                   if i < len(r) and i not in used and r[i].strip()
                   and not headers[i].lower().startswith(SKIP_QUESTION)]
        pdir = os.path.join(here, 'photos', slug)
        got = []
        for k, u in enumerate(urls, 1):
            ext = os.path.splitext(urllib.parse.urlparse(u).path)[1].lower() or '.jpg'
            fn = 'photo-%d%s' % (k, ext)
            try:
                os.makedirs(pdir, exist_ok=True)
                urllib.request.urlretrieve(u, os.path.join(pdir, fn))
                got.append(fn)
            except Exception as e:
                print('  could not download %s (%s)' % (u, e))
        story = {
            'slug': slug, 'approved': False, 'type': g('event_type').lower(),
            'label': '', 'names': name, 'date_label': '', 'title': '', 'paras': [], 'pull_quote': '',
            'note_base': NOTE_BASE.get(g('event_type').lower().strip(), NOTE_DEFAULT),
            'note_personal': '',
            'photos_dir': '../photos/' + slug, 'photos': got,
            'submitted_at': g('submitted_at'), 'name_display': g('name_display'),
            'whatsapp': g('whatsapp'), 'answers': answers,
        }
        json.dump(story, open(path, 'w'), indent=2, ensure_ascii=False)
        made += 1
        todo = []
        if not story['name_display']: todo.append('name display choice is empty (ask before using any name)')
        if 'keepsake' in idx and not truthy(g('keepsake')): todo.append('keepsake opt-in not ticked')
        if not got: todo.append('no photos')
        et = g('event_type').lower()
        if g('minors').lower().startswith('y') and not truthy(g('guardian')): todo.append('under-18s appear but guardian consent is empty')
        if et == 'corporate' and not truthy(g('organiser')): todo.append('corporate: organiser approval missing')
        if et == 'wedding' and not truthy(g('partner')): todo.append('wedding: partner agreement missing')
        if not story['whatsapp']: todo.append('no WhatsApp number')
        print('row %d: wrote stories/%s.json, %d photo(s)' % (n, slug, len(got)))
        for t in todo: print('   CHECK:', t)
    print('done: %d draft(s). Next: write title, paras, pull_quote, label, date_label and note_personal (one sentence from their answers); send to the customer; set approved true; run build.py' % made)

main()
