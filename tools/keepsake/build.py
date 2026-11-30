#!/usr/bin/env python3
"""Build one keepsake page from stories/<slug>.json.
Usage: python3 build.py stories/adra-imani.json
Writes out/k/<token>/index.html plus web-sized photos beside it.
The token is random and saved in tokens.json so the link stays the same on rebuild."""
import json, os, random, string, subprocess, sys, shutil

here = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1]
d = json.load(open(src))
tok_path = os.path.join(here, 'tokens.json')
tokens = json.load(open(tok_path)) if os.path.exists(tok_path) else {}
if d['slug'] not in tokens:
    tokens[d['slug']] = ''.join(random.SystemRandom().choice(string.ascii_lowercase + string.digits) for _ in range(10))
    json.dump(tokens, open(tok_path, 'w'), indent=2)
token = tokens[d['slug']]
out = os.path.join(here, 'out', 'k', token)
if os.path.isdir(out):
    shutil.rmtree(out)
os.makedirs(out)

photos_dir = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(src)), d['photos_dir']))
web = []
for i, f in enumerate(d['photos'], 1):
    name = 'photo-%d.jpg' % i
    # sips converts HEIC/PNG/JPEG to a 1000px JPEG and applies the orientation
    subprocess.check_call(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '78', '-Z', '1000',
                           os.path.join(photos_dir, f), '--out', os.path.join(out, name)],
                          stdout=subprocess.DEVNULL)
    web.append(name)

data = {k: d[k] for k in ('names', 'label', 'date_label', 'title', 'paras', 'pull_quote', 'note')}
data['photos'] = web
html = open(os.path.join(here, 'template.html')).read()
html = html.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
html = html.replace('__TITLE__', d['title'].replace('<', ''))
open(os.path.join(out, 'index.html'), 'w').write(html)
print('built /k/%s/' % token)
