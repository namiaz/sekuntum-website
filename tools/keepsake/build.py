#!/usr/bin/env python3
"""Build one keepsake page from stories/<slug>.json.
Usage: python3 build.py stories/adra-imani.json
Writes out/k/<token>/index.html plus web-sized photos beside it.
The token is random and saved in tokens.json so the link stays the same on rebuild."""
import json, os, random, string, subprocess, sys, shutil

here = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1]
d = json.load(open(src))
import re
tok_path = os.path.join(here, 'tokens.json')
tokens = json.load(open(tok_path)) if os.path.exists(tok_path) else {}
forced = os.environ.get('KEEPSAKE_TOKEN')   # set by the automatic build so the link is fixed in the sheet
if forced:
    if not re.fullmatch(r'[a-z0-9]{10}', forced):
        sys.exit('bad KEEPSAKE_TOKEN')
    token = forced
else:
    if d['slug'] not in tokens:
        tokens[d['slug']] = ''.join(random.SystemRandom().choice(string.ascii_lowercase + string.digits) for _ in range(10))
        json.dump(tokens, open(tok_path, 'w'), indent=2)
    token = tokens[d['slug']]
out = os.path.join(os.environ.get('KEEPSAKE_OUT') or os.path.join(here, 'out', 'k'), token)
if os.path.isdir(out):
    shutil.rmtree(out)
os.makedirs(out)

photos_dir = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(src)), d['photos_dir']))
web = []
shapes = []
for i, f in enumerate(d['photos'], 1):
    name = 'photo-%d.jpg' % i
    # sips converts HEIC/PNG/JPEG to a 1000px JPEG and applies the orientation
    subprocess.check_call(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '78', '-Z', '1000',
                           os.path.join(photos_dir, f), '--out', os.path.join(out, name)],
                          stdout=subprocess.DEVNULL)
    web.append(name)
    # shape of the finished photo: p tall, l wide, s about square (used to pick the photo page layout)
    dims = subprocess.check_output(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', os.path.join(out, name)]).decode()
    w, h = [int(l.split(':')[1]) for l in dims.splitlines() if 'pixel' in l][:2]
    shapes.append('p' if h > w * 1.15 else 'l' if w > h * 1.15 else 's')

data = {k: d[k] for k in ('names', 'label', 'date_label', 'title', 'paras', 'pull_quote')}
# note = the standard line for the event type plus one personal sentence; a plain "note" still works
data['note'] = d.get('note') or (d.get('note_base', '') + ' ' + d.get('note_personal', '')).strip()
data['photos'] = web
data['shapes'] = shapes
html = open(os.path.join(here, 'template.html')).read()
html = html.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
html = html.replace('__TITLE__', d['title'].replace('<', ''))
open(os.path.join(out, 'index.html'), 'w').write(html)
print('built /k/%s/' % token)
