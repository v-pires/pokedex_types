#!/usr/bin/env python3
"""Builds dist/pokemon-quiz-single-file.html: ONE html file with the CSS, JS, data, fonts, ball sprites and every
   image/cry embedded (about 40 MB: too big for a claude.ai Artifact, fine for any normal host). Handy for sharing or for uploading to places that only accept a single file.
   python3 scripts/bundle-single-file.py"""
import base64, json, re, sys
from _common import ROOT, ASSETS, LAST_POKEMON, LAST_GEN1, p4

MIME = {".png": "image/png", ".woff2": "font/woff2", ".webp": "image/webp"}
b64 = lambda path: base64.b64encode(path.read_bytes()).decode()

def inline_css(m):
    css_path = ROOT / m.group(1); css = css_path.read_text(encoding="utf-8")
    def url(u):
        target = (css_path.parent / u.group(1)).resolve()
        return f'url("data:{MIME[target.suffix]};base64,{b64(target)}")'
    css = re.sub(r'url\(["\']?(?!data:|http|#)([^"\')]+)["\']?\)', url, css)
    return f"<style>/* {m.group(1)} */\n{css}</style>"

def inline_js(m):
    src = m.group(1); js = (ROOT / src).read_text(encoding="utf-8")
    if "</script" in js: sys.exit(f"{src} contains </script>")
    pack = ""
    if src == "js/config.js":                      # embed the assets right before the config that would otherwise point at assets/
        pack = "window.ASSET_PACK=" + json.dumps({
            "art": [b64(ASSETS / "artwork" / f"{p4(i)}.webp") for i in range(1, LAST_POKEMON + 1)],
            "artS": [b64(ASSETS / "artwork_shiny" / f"{p4(i)}.webp") for i in range(1, LAST_POKEMON + 1)],
            "spr": [b64(ASSETS / "sprites" / f"{p4(i)}.png") for i in range(1, LAST_GEN1 + 1)],
            "sprS": [b64(ASSETS / "sprites_shiny" / f"{p4(i)}.png") for i in range(1, LAST_GEN1 + 1)],
            "cry": [b64(ASSETS / "cries" / f"{p4(i)}.wav") for i in range(1, LAST_POKEMON + 1)]}, separators=(",", ":")) + ";\n"
    return f"<script>/* {src} */\n{pack}{js}</script>"

html = (ROOT / "index.html").read_text(encoding="utf-8")
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
html = re.sub(r'<script src="([^"]+)"></script>', inline_js, html)
out = ROOT / "dist" / "pokemon-quiz-single-file.html"; out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size/1e6:.1f} MB)" + ("  [over the 16 MB Artifact limit]" if out.stat().st_size > 16e6 else ""))
