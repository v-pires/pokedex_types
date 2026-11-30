#!/usr/bin/env python3
"""Static wiring check: every file referenced by index.html / the CSS exists, every JS and CSS file is actually loaded,
   and every element id used by the JavaScript (the $("...") calls) exists in index.html.
   python3 scripts/check-references.py     -> exit code 1 if anything is wrong"""
import re, sys
from _common import ROOT

html = (ROOT / "index.html").read_text(encoding="utf-8")
problems = []
def exists(rel, base=ROOT, where=""):
    if not (base / rel).resolve().exists(): problems.append(f"{where}: missing file {rel}")

# 1. index.html -> local files, and no unused/unlisted code files
refs = re.findall(r'(?:href|src)="([^"#:]+)"', html)
for r in refs: exists(r, ROOT, "index.html")
for kind in ("js", "css"):
    listed = {r for r in refs if r.startswith(kind + "/")}
    on_disk = {f"{kind}/{p.name}" for p in (ROOT / kind).glob(f"*.{kind}")}
    for f in sorted(on_disk - listed): problems.append(f"{f}: exists but is not loaded by index.html")
js_order = [r for r in refs if r.startswith("js/")]
if js_order and js_order[-1] != "js/main.js": problems.append("js/main.js must be the last script")

# 2. CSS url(...) -> relative to the CSS file
for css in sorted((ROOT / "css").glob("*.css")):
    for u in re.findall(r'url\(["\']?([^"\')]+)["\']?\)', css.read_text(encoding="utf-8")):
        if not u.startswith(("data:", "http", "#")): exists(u, css.parent, f"css/{css.name}")

# 3. asset folders that js/config.js builds paths from
cfg = (ROOT / "js" / "config.js").read_text(encoding="utf-8")
base = re.search(r'ASSET_BASE\s*=\s*"([^"]+)"', cfg).group(1)
for sub in re.findall(r'ASSET_BASE \+ "([a-z]+)/"', cfg): exists(base + sub, ROOT, "js/config.js")

# 4. literal paths in the JS files
for js in sorted((ROOT / "js").glob("*.js")):
    for lit in re.findall(r'["\']((?:assets|data|css|js)/[\w./-]+)["\']', js.read_text(encoding="utf-8")):
        exists(lit, ROOT, f"js/{js.name}")

# 5. element ids used by the JS exist in the page
ids = set(re.findall(r'id="([\w-]+)"', html))
for js in sorted((ROOT / "js").glob("*.js")):
    for i in set(re.findall(r'\$\("([\w-]+)"\)', js.read_text(encoding="utf-8"))):
        if i not in ids: problems.append(f"js/{js.name}: $(\"{i}\") but index.html has no id=\"{i}\"")

if problems:
    print(f"{len(problems)} problem(s):"); [print(" -", p) for p in problems]; sys.exit(1)
print(f"OK: {len(refs)} references in index.html, CSS urls, config paths and {len(ids)} element ids all resolve")
