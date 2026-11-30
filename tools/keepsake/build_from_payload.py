#!/usr/bin/env python3
"""Build one approved keepsake from a JSON payload and add it to the homepage shelf.
Used by the GitHub workflow (the payload comes from the Google Sheet tick).
Reads the payload from the STORY environment variable, or from a file given as argv[1].
Writes site/k/<token>/ and edits site/index.html. Run from the repo root."""
import json, os, re, subprocess, sys, tempfile, urllib.parse, urllib.request

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, '..', '..'))
raw = open(sys.argv[1]).read() if len(sys.argv) > 1 else os.environ['STORY']
p = json.loads(raw)

if p.get('action') == 'remove':
    import shutil
    tok = p.get('token', '')
    if not re.fullmatch(r'[a-z0-9]{10}', tok): sys.exit('bad token')
    shutil.rmtree(os.path.join(root, 'site', 'k', tok), ignore_errors=True)
    subprocess.check_call([sys.executable, os.path.join(here, 'add_to_shelf.py'), '--remove', tok], cwd=root)
    print('removed', tok)
    sys.exit(0)

def need(k):
    v = p.get(k)
    if not v: sys.exit('missing field: ' + k)
    return v

token, slug = need('token'), need('slug')
if not re.fullmatch(r'[a-z0-9]{10}', token): sys.exit('bad token')
if not re.fullmatch(r'[a-z0-9-]{1,60}', slug): sys.exit('bad slug')
for k in ('names', 'label', 'date_label', 'title', 'pull_quote', 'note', 'shelf_name', 'type'):
    need(k)
paras = need('paras')
photos = need('photos')
if not isinstance(paras, list) or not isinstance(photos, list): sys.exit('bad paras/photos')
photos = photos[:4]   # the book shows 4 photos at most; extra uploads are never downloaded or saved

hosts = {'storage.tally.so'} | set(filter(None, os.environ.get('KEEPSAKE_ALLOW_HOSTS', '').split(',')))
work = tempfile.mkdtemp()
files = []
for i, u in enumerate(photos, 1):
    pu = urllib.parse.urlparse(u)
    if pu.scheme not in ('https', 'http') or pu.hostname not in hosts:
        sys.exit('photo host not allowed: %s' % pu.hostname)
    ext = os.path.splitext(pu.path)[1].lower()
    if ext not in ('.jpg', '.jpeg', '.png', '.heic', '.webp'): sys.exit('photo type not allowed: ' + ext)
    fn = 'in-%d%s' % (i, ext)
    urllib.request.urlretrieve(u, os.path.join(work, fn))
    files.append(fn)

story = {k: p[k] for k in ('slug', 'type', 'label', 'names', 'date_label', 'title', 'paras', 'pull_quote', 'note')}
story['photos_dir'] = '.'
story['photos'] = files
sp = os.path.join(work, 'story.json')
json.dump(story, open(sp, 'w'))

env = dict(os.environ, KEEPSAKE_TOKEN=token, KEEPSAKE_OUT=os.path.join(root, 'site', 'k'))
subprocess.check_call([sys.executable, os.path.join(here, 'build.py'), sp], env=env)
if p.get('preview'):
    print('preview only: not added to the shelf')
else:
    subprocess.check_call([sys.executable, os.path.join(here, 'add_to_shelf.py'), token, p['shelf_name'], p['type']], cwd=root)
print('ok', token)
