#!/usr/bin/env python3
"""Checks that every image, cry, font and data file the game needs exists and is readable (not truncated or corrupt).
   python3 scripts/validate-assets.py        -> exit code 1 if anything is wrong"""
import json, sys, wave
from PIL import Image
from _common import ROOT, ASSETS, DATA, LAST_POKEMON, LAST_GEN1, p4

problems = []
def check_image(path, size=None):
    try:
        with Image.open(path) as im:
            im.load()
            if size and im.size != size: problems.append(f"{path.relative_to(ROOT)}: size {im.size}, expected {size}")
    except Exception as e: problems.append(f"{path.relative_to(ROOT)}: {e.__class__.__name__}: {str(e)[:60]}")

def check_wav(path):
    try:
        with wave.open(str(path)) as w:
            if w.getnframes() == 0: problems.append(f"{path.relative_to(ROOT)}: empty audio")
    except Exception as e: problems.append(f"{path.relative_to(ROOT)}: {e.__class__.__name__}: {str(e)[:60]}")

for i in range(1, LAST_POKEMON + 1):
    for folder in ("artwork", "artwork_shiny"): check_image(ASSETS / folder / f"{p4(i)}.webp", (150, 150))
    check_wav(ASSETS / "cries" / f"{p4(i)}.wav")
for i in range(1, LAST_GEN1 + 1):
    for folder in ("sprites", "sprites_shiny"): check_image(ASSETS / folder / f"{p4(i)}.png")
for b in ("poke-ball", "great-ball", "ultra-ball", "master-ball"): check_image(ASSETS / "balls" / f"{b}.png")
for f in ("PressStart2P-Regular.woff2", "VT323-Regular.woff2"):
    if not (ASSETS / "fonts" / f).exists(): problems.append(f"assets/fonts/{f}: missing")
try:
    data = json.loads((DATA / "pokemon.json").read_text(encoding="utf-8"))
    if [p["id"] for p in data] != list(range(1, LAST_POKEMON + 1)): problems.append("data/pokemon.json: ids are not 1..1025")
    for p in data:
        if not p["types"] or not p["name"]: problems.append(f"data/pokemon.json: #{p['id']} has no name or types")
except Exception as e: problems.append(f"data/pokemon.json: {e}")
for f in ("pokemon.js", "sfx.js"):
    if not (DATA / f).exists(): problems.append(f"data/{f}: missing (run scripts/build-data.py / build-sfx.py)")

if problems:
    print(f"{len(problems)} problem(s):"); [print(" -", p) for p in problems[:40]]; sys.exit(1)
print(f"OK: {LAST_POKEMON} artworks + shiny artworks + cries, {LAST_GEN1} sprites + shiny sprites, 4 balls, 2 fonts, data files")
