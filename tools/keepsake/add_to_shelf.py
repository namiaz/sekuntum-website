#!/usr/bin/env python3
"""Add a book to the BOOKS list in site/index.html. Safe to run twice: a token already on the shelf is left alone.
Usage (from repo root): python3 tools/keepsake/add_to_shelf.py <token> "<shelf name>" <event type>"""
import re, sys

if len(sys.argv) == 3 and sys.argv[1] == '--remove':
    # Usage: add_to_shelf.py --remove <token>   (takes the book's line out of the BOOKS list; its slot becomes empty)
    tok = sys.argv[2]
    if not re.fullmatch(r'[a-z0-9]{10}', tok): sys.exit('bad token')
    path = 'site/index.html'
    s = open(path, encoding='utf-8').read()
    m = re.search(r"var BOOKS=\[\n(.*?)\n\];", s, re.S)
    if not m: sys.exit('BOOKS list not found')
    lines = [l for l in m.group(1).split('\n') if "/k/%s/" % tok not in l]
    body = '\n'.join(lines).rstrip().rstrip(',')
    # keep commas between entries only
    body = re.sub(r"\}\s*\n\s*\{", "},\n {", body)
    s = s[:m.start(1)] + body + s[m.end(1):]
    open(path, 'w', encoding='utf-8').write(s)
    print('removed from the shelf'); sys.exit(0)

token, name, etype = sys.argv[1], sys.argv[2], sys.argv[3].lower()
if not re.fullmatch(r'[a-z0-9]{10}', token): sys.exit('bad token')
name = re.sub(r"[^\w \-'.]", '', name).strip()[:40].replace("'", "\\'")
if not name: sys.exit('empty shelf name')
theme = {'wedding': 'blush', 'birthday': 'blush', 'corporate': 'sage', 'school': 'sage'}.get(etype, 'forest')

path = 'site/index.html'
s = open(path, encoding='utf-8').read()
m = re.search(r"var BOOKS=\[\n(.*?)\n\];", s, re.S)
if not m: sys.exit('BOOKS list not found')
body = m.group(1)
if "/k/%s/" % token in body:
    print('already on the shelf'); sys.exit(0)
nums = [int(x) for x in re.findall(r"\{n:(\d+),", body)]
n = max(nums + [0]) + 1
if n > 50: sys.exit('shelf is full')
line = " {n:%d,names:'%s',theme:'%s',src:'/k/%s/'}" % (n, name, theme, token)
new = (body.rstrip() + ',\n' + line) if body.strip() else line
s = s[:m.start(1)] + new + s[m.end(1):]
open(path, 'w', encoding='utf-8').write(s)
print('shelf book', n)
