#!/usr/bin/env python3
"""Real-browser check (Chromium via Playwright). Loads the game from disk AND over http, then:
   - fails on any console error, page error, failed request or HTTP 4xx/5xx
   - checks that all 1025 artworks + shiny artworks + cries and 151 sprites + shiny sprites load and decode
   - plays every game for a few questions, opens the Pokédex on every generation (no broken images)
   - saves screenshots to tests/screenshots/ (git-ignored)
   Needs:  pip install playwright && playwright install chromium
   Run:    python3 tests/browser-check.py [--target index.html]"""
import argparse, functools, http.server, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = Path(__file__).resolve().parent / "screenshots"; SHOTS.mkdir(exist_ok=True)
problems = []

def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=str(ROOT))
    srv = socketserver.TCPServer(("127.0.0.1", 0), handler); threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

def run(browser, url, label):
    page = browser.new_page(viewport={"width": 1100, "height": 860}); bad = []
    page.on("pageerror", lambda e: bad.append(f"page error: {str(e)[:160]}"))
    page.on("console", lambda m: bad.append(f"console error: {m.text[:160]}") if m.type == "error" else None)
    page.on("requestfailed", lambda r: bad.append(f"request failed: {r.url[-80:]}"))
    page.on("response", lambda r: bad.append(f"HTTP {r.status}: {r.url[-80:]}") if r.status >= 400 else None)
    page.goto(url); page.wait_for_selector("#loader", state="detached", timeout=15000)
    fonts = page.evaluate("[document.fonts.check('12px \"Press Start 2P\"'), document.fonts.check('20px VT323')]")
    if fonts != [True, True]: bad.append(f"fonts did not load: {fonts}")
    page.screenshot(path=SHOTS / f"{label}-boot.png"); page.wait_for_timeout(2800)
    page.click("#title"); page.wait_for_timeout(900); page.screenshot(path=SHOTS / f"{label}-menu.png")

    # every image / sprite / cry decodes
    broken = page.evaluate("""async () => {
      const load = (src, el) => new Promise(r => { el.onload = el.onloadedmetadata = () => r(true); el.onerror = () => r(false); el.src = src; });
      const out = [];
      for (let i = 1; i <= 1025; i++) {
        for (const k of ['art', 'artS']) if (!(await load(ASSET[k](i), new Image()))) out.push(k + ' ' + i);
        const a = new Audio(); a.preload = 'metadata'; if (!(await load(ASSET.cry(i), a)) || !(a.duration > 0)) out.push('cry ' + i); }
      for (let i = 1; i <= 151; i++) for (const k of ['spr', 'sprS']) if (!(await load(ASSET[k](i), new Image()))) out.push(k + ' ' + i);
      return out; }""")
    if broken: bad.append(f"assets that fail to load: {broken[:10]} (+{max(0, len(broken) - 10)})")

    # play every game a little
    for k, game in enumerate(page.evaluate("MENU.map(m => m[0])")):
        page.click(f"#glist .gi:nth-child({k + 1})"); page.wait_for_timeout(250); page.click("#gopts .ob:nth-child(1)")
        page.wait_for_timeout(2500)
        if game == "dle":
            page.fill("#dli", "Pikachu"); page.click("#dgb"); page.wait_for_timeout(300)
        elif game == "mem":
            page.click("#memg .mcd:nth-child(1)"); page.click("#memg .mcd:nth-child(2)"); page.wait_for_timeout(400)
        else:
            for _ in range(3):
                page.wait_for_timeout(1300)
                if page.evaluate("GM[Q.g].kind") == "types": page.click("#grid .t:nth-child(1)"); page.click("#go")
                else: page.click("#opts .o:nth-child(1)")
                page.wait_for_timeout(1700); page.click("#go")
        page.screenshot(path=SHOTS / f"{label}-{game}.png")
        page.click("#exit" if game not in ("dle", "mem") else "#dlx" if game == "dle" else "#memx")
        if game not in ("dle",): page.click("#exit" if game not in ("mem",) else "#memx")   # second tap confirms
        page.wait_for_timeout(1500)
        if not page.is_visible("#menu"): page.screenshot(path=SHOTS / f"{label}-stuck-{game}.png"); bad.append(f"{game}: did not return to the menu")

    # what jsdom can't see: CSS regressions (the ball's bottom half and the nav buttons were once hidden by scene rules that reused
    # their class names) and the real look of the legendary / shiny entrance
    page.evaluate("SHINY_ODDS = 1; GM.t.pool = () => [D[149]]; show('start'); quizStart('t', 10)")
    css = page.evaluate("(() => { const q = s => getComputedStyle(document.querySelector(s)); return [q('#ball .bb').opacity, q('.nav .nb').opacity, q('.nav .nb').position] })()")
    if css != ["1", "1", "static"]: bad.append(f"CSS class collision is back (ball bottom opacity, nav button opacity, position): {css}")
    page.wait_for_timeout(2600)                                          # ball wobble + opening, then the entrance
    fx = page.evaluate("(() => ({leg: $('pic').classList.contains('leg'), rays: getComputedStyle(document.querySelector('.lg')).opacity, shiny: $('img').src.includes('artwork_shiny'), tags: $('chips').children.length, dlg: $('dlg').textContent}))()")
    if not (fx["leg"] and fx["rays"] == "1" and fx["shiny"] and fx["tags"] == 2): bad.append(f"legendary/shiny entrance not shown: {fx}")
    page.screenshot(path=SHOTS / f"{label}-legendary-shiny.png"); page.evaluate("SHINY_ODDS = 20; GM.t.pool = () => D")
    page.click("#exit"); page.click("#exit"); page.wait_for_timeout(1500)

    # Pokédex: every generation tab, eager-load all images, none may be broken
    page.click("#pdex"); page.wait_for_timeout(400)
    for g in range(1, 10):
        page.click(f"#dfil button:nth-child({g})"); page.evaluate("document.querySelectorAll('#dgrid img').forEach(i => i.loading = 'eager')"); page.wait_for_timeout(500)
        n = page.evaluate("[...document.querySelectorAll('#dgrid img')].filter(i => i.complete && i.naturalWidth === 0).length")
        if n: bad.append(f"Pokédex generation {g}: {n} broken images")
    page.screenshot(path=SHOTS / f"{label}-pokedex.png")
    for e in bad: problems.append(f"[{label}] {e}")
    print(f"[{label}] {'OK' if not bad else str(len(bad)) + ' problem(s)'}"); page.close()

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--target", default="index.html"); a = ap.parse_args()
    srv = serve()
    with sync_playwright() as p:
        b = p.chromium.launch()
        run(b, (ROOT / a.target).as_uri(), "file")
        run(b, f"http://127.0.0.1:{srv.server_address[1]}/{a.target}", "http")
        b.close()
    srv.shutdown()
    if problems: print("\n".join(problems)); sys.exit(1)
    print("browser check passed: file:// and http, no errors, no missing files")

if __name__ == "__main__": main()
