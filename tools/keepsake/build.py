#!/usr/bin/env python3
"""Build one keepsake page from stories/<slug>.json.
Usage: python3 build.py stories/adra-imani.json
Writes out/k/<token>/index.html plus web-sized photos beside it.
The token is random and saved in tokens.json so the link stays the same on rebuild."""
import json, os, random, string, subprocess, sys, shutil, html as htmllib, base64, tempfile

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

def make_share_card(names, label, dest):
    """1200x630 cover image for the WhatsApp / social link preview, drawn by headless Chrome.
    Returns True if the image was written. Without Chrome the page still builds, just with no preview picture."""
    chrome = os.environ.get('CHROME') or next((c for c in (
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        shutil.which('google-chrome') or '', shutil.which('chromium') or '', shutil.which('chrome') or '') if c and os.path.exists(c)), None)
    if not chrome:
        return False
    bloom = open(os.path.join(here, '..', '..', 'site', 'assets', 'logo', 'sekuntum-icon-blossom-ivory.svg'), 'rb').read()
    size = 96 if len(names) <= 22 else 76 if len(names) <= 34 else 60
    card = open(os.path.join(here, 'cover_card.html')).read()
    card = (card.replace('__SIZE__', str(size)).replace('__BLOOM__', base64.b64encode(bloom).decode())
            .replace('__NAMES__', htmllib.escape(names)).replace('__LABEL__', htmllib.escape(label)))
    tmp = tempfile.mkdtemp()
    try:
        page = os.path.join(tmp, 'card.html'); png = os.path.join(tmp, 'card.png')
        open(page, 'w').write(card)
        subprocess.run([chrome, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-sandbox',
                        '--window-size=1200,630', '--virtual-time-budget=8000', '--screenshot=' + png, 'file://' + page],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
        if not os.path.exists(png):
            return False
        subprocess.check_call(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '85', png, '--out', dest], stdout=subprocess.DEVNULL)
        return True
    except Exception:
        return False
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

has_card = make_share_card(d['names'], d['label'], os.path.join(out, 'share.jpg'))
og_image = ('<meta property="og:image" content="https://sekuntum.my/k/%s/share.jpg">\n'
            '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' % token) if has_card else ''
html = open(os.path.join(here, 'template.html')).read()
html = html.replace('__OGTITLE__', htmllib.escape('A keepsake for ' + d['names'], quote=True))
html = html.replace('__TOKEN__', token)
html = html.replace('__OGIMAGE__', og_image)
html = html.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
html = html.replace('__TITLE__', d['title'].replace('<', ''))
open(os.path.join(out, 'index.html'), 'w').write(html)
print('built /k/%s/' % token)
