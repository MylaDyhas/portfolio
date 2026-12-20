#!/usr/bin/env python3
"""Regenerate the About page's shared regions from the Home page."""
import argparse
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
home = (root / "index.html").read_text()
path = root / "about.html"
page = path.read_text()

def region(src, start, end):
    return src[src.index(start):src.index(end, src.index(start)) + len(end)]

head = region(home, "<head>", "</head>")
head = head.replace(
    '<title data-i18n="title">Liudmyla Dyhas | UX/UI &amp; Web Designer</title>',
    '<title data-i18n="about_page_document_title">About | Liudmyla Dyhas</title>',
).replace('  <script defer', '  <script defer', 1)
head = head.replace('</head>', '  <link rel="stylesheet" href="css/about.css">\n</head>')

def routes(fragment):
    fragment = fragment.replace('href="#home"', 'href="index.html#home"')
    fragment = fragment.replace('href="#projects"', 'href="index.html#projects"')
    return fragment.replace(' aria-current="location"', '').replace(
        'href="about.html"', 'href="about.html" aria-current="page"')

parts = {
    "head": head,
    "header": routes(region(home, '<header class="site-header', '</header>')),
    "menu": routes(region(home, '<nav id="main-menu"', '</nav>')),
    "availability": re.search(r'<a class="pill pill--availability".*?</a>', home).group(),
    "social": region(home, '<ul class="social"', '</ul>'),
    "footer": routes(region(home, '<footer class="footer"', '</footer>')),
    "cursor": region(home, '<div class="morph-cursor"', '</div>'),
}
for key, part in parts.items():
    opening = '<!-- shared:' + key + ':start -->'
    closing = '<!-- shared:' + key + ':end -->'
    regex = re.escape(opening) + r'.*?' + re.escape(closing)
    page, n = re.subn(regex, lambda m: opening + '\n' + part + '\n' + closing, page, flags=re.S)
    if n != 1:
        raise ValueError(f'Expected exactly one {key} region; found {n}')

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true", help="Fail if the shared regions are stale.")
args = parser.parse_args()
if args.check:
    if page != path.read_text():
        raise SystemExit("About shared regions are stale. Run scripts/sync_about_shell.py.")
else:
    path.write_text(page)
