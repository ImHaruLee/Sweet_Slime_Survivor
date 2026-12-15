#!/usr/bin/env python3
"""Refresh asset cache-busters in index.html and build the single-file page.

    python3 tools/build-standalone.py dist/play.html

1. Every `assets/*.css?v=` and `src/*.js?v=` link in index.html gets the first
   12 hex digits of the file's SHA-256 (index.html is rewritten in place).
2. The output page is index.html with each stylesheet and script inlined and
   each `url(fonts/...)` in the CSS embedded as a base64 data URI, so it runs
   from one file with nothing else next to it.
"""
import base64
import hashlib
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LINK = re.compile(r'<link rel="stylesheet" href="([^"?]+)\?v=[0-9a-f]+">')
SCRIPT = re.compile(r'<script src="([^"?]+)\?v=[0-9a-f]+"></script>')
FONT_TYPES = {'.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf'}


def digest(rel):
    return hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()[:12]


def refresh_hashes(html):
    html = LINK.sub(lambda m: f'<link rel="stylesheet" href="{m.group(1)}?v={digest(m.group(1))}">', html)
    return SCRIPT.sub(lambda m: f'<script src="{m.group(1)}?v={digest(m.group(1))}"></script>', html)


def inline_css(rel):
    css_path = ROOT / rel
    css = css_path.read_text(encoding='utf-8')

    def embed(m):
        target = (css_path.parent / m.group(1)).resolve()
        data = base64.b64encode(target.read_bytes()).decode('ascii')
        return f'url(data:{FONT_TYPES[target.suffix]};base64,{data})'

    css = re.sub(r'url\((fonts/[^)]+)\)', embed, css)
    return '<style>\n' + css + '\n</style>'


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    index = ROOT / 'index.html'
    html = refresh_hashes(index.read_text(encoding='utf-8'))
    index.write_text(html, encoding='utf-8')
    page = LINK.sub(lambda m: inline_css(m.group(1)), html)
    page = SCRIPT.sub(lambda m: '<script>\n' + (ROOT / m.group(1)).read_text(encoding='utf-8') + '\n</script>', page)
    out = ROOT / sys.argv[1]
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(page, encoding='utf-8')
    print(f'{out.name}: {len(page.encode("utf-8")):,} bytes')


if __name__ == '__main__':
    main()
