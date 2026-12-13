#!/usr/bin/env python3
"""Makes ONE self-contained file (pizza-pie-quest-single.html) from the project.
Run again after editing:  python3 tools/build-single.py"""
import base64, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p: base64.b64encode((root / p).read_bytes()).decode()
html = (root / 'index.html').read_text(encoding='utf-8')

def css(m):
    text = (root / m.group(1)).read_text(encoding='utf-8')
    text = re.sub(r"url\('\.\./(assets/fonts/[^']+)'\)", lambda f: f"url(data:font/woff2;base64,{b64(f.group(1))})", text)
    return f'<style>\n{text}</style>'

def js(m):
    text = (root / m.group(1)).read_text(encoding='utf-8').replace('</script', '<\\/script')
    return f'<script>\n{text}</script>'

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
html = html.replace('href="assets/icons/pizza.svg"', f'href="data:image/svg+xml;base64,{b64("assets/icons/pizza.svg")}"')
html = re.sub(r"assets/images/[\w-]+\.webp", lambda m: 'data:image/webp;base64,' + b64(m.group(0)) if (root / m.group(0)).exists() else m.group(0), html)
out = root / 'pizza-pie-quest-single.html'
out.write_text(html, encoding='utf-8')
print('Wrote', out.name, f'{out.stat().st_size // 1024} KB')
