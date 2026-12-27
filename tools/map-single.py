"""Puts the knowledge map into one HTML file that needs no network.

    python3 tools/map-single.py <file.html>     # keep it outside this repo
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
read = lambda name: (ROOT / name).read_text('utf-8')

page = read('map.html')
page = page.replace('<link rel="stylesheet" href="map.css">', f'<style>\n{read("map.css")}</style>')
data = ''
for name in ['map', 'progress-sample']:
    small = json.dumps(json.loads(read(f'data/{name}.json')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    data += f'<script type="application/json" id="data-{name}">{small}</script>\n'
for name in ['map-rules.js', 'map.js']:
    page = page.replace(f'<script src="{name}"></script>', f'{data}<script>\n{read(name)}</script>')
    data = ''
assert not re.search(r'<script src|<link rel="stylesheet"', page), 'something is still outside the file'
out = Path(sys.argv[1])
out.write_text(page, 'utf-8')
print(f'{out}: {out.stat().st_size / 1000:.0f} KB')
