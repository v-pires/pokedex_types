#!/usr/bin/env python3
"""Downloads and converts the game's images and cries into assets/ (idempotent: valid files are skipped).
     assets/artwork/0001.webp          150 px official artwork, #1-#1025            (PokéAPI/sprites)
     assets/artwork_shiny/0001.webp    the same artwork in its shiny colours, #1-#1025
     assets/sprites/0001.png           16-bit sprite (FireRed/LeafGreen), Gen 1
     assets/sprites_shiny/0001.png     the same sprite, shiny, Gen 1
     assets/cries/0001.wav             cry, 8-bit 11 kHz mono, #1-#1025             (PokéAPI/cries: the original "legacy"
                                       cry where one exists, the modern one otherwise; volume-matched, via ffmpeg)
   Needs:  pip install pillow numpy   and ffmpeg on the PATH (cries only).
   Examples:  python3 scripts/fetch-assets.py                          # everything
              python3 scripts/fetch-assets.py --only cries --range 152-251
              python3 scripts/fetch-assets.py --only cries --normalize     # just re-match the volume of existing cries"""
import argparse, os, shutil, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from _common import ASSETS, LAST_POKEMON, LAST_GEN1, LAST_CRY, p4, download

SPRITES = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"
CRIES = "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/{}/{}.ogg"

def valid_image(path, size=None):
    try:
        with Image.open(path) as im:
            im.load(); return size is None or im.size == size
    except Exception: return False

def valid_wav(path):
    try:
        with wave.open(str(path)) as w: return w.getnframes() > 0
    except Exception: return False

def artwork(i, shiny=False):
    folder = "artwork_shiny" if shiny else "artwork"
    out = ASSETS / folder / f"{p4(i)}.webp"
    if out.exists() and valid_image(out, (150, 150)): return
    tmp = out.with_suffix(".tmp.webp"); raw = ASSETS / folder / f".{p4(i)}.png"
    download(SPRITES + "other/official-artwork/" + ("shiny/" if shiny else "") + f"{i}.png", raw)
    im = Image.open(raw).convert("RGBA"); im = im.crop(im.getbbox()); im.thumbnail((150, 150))
    canvas = Image.new("RGBA", (150, 150), (0, 0, 0, 0)); canvas.paste(im, ((150 - im.width) // 2, (150 - im.height) // 2))
    canvas.save(tmp, "WEBP", quality=70, method=6); os.replace(tmp, out); raw.unlink()

def sprite(i, shiny=False):
    folder = "sprites_shiny" if shiny else "sprites"
    out = ASSETS / folder / f"{p4(i)}.png"
    if out.exists() and valid_image(out): return
    download(SPRITES + "versions/generation-iii/firered-leafgreen/" + ("shiny/" if shiny else "") + f"{i}.png", out)
    if not valid_image(out): out.unlink(); raise RuntimeError(f"bad sprite {i}")

def normalize_wav(path, target=115):
    """Scale an 8-bit mono wav so its loudest sample reaches ~90 % (cries from different games differ a lot in volume)."""
    with wave.open(str(path)) as w: params, frames = w.getparams(), w.readframes(w.getnframes())
    x = np.frombuffer(frames, dtype=np.uint8).astype(np.int16) - 128; peak = int(np.abs(x).max()) if len(x) else 0
    if peak == 0 or abs(peak - target) <= 2: return
    y = np.clip(np.round(x * min(target / peak, 6)), -127, 127).astype(np.int16) + 128
    tmp = str(path) + ".tmp"
    with wave.open(tmp, "wb") as w: w.setparams(params); w.writeframes(y.astype(np.uint8).tobytes())
    os.replace(tmp, path)

def cry(i):
    out = ASSETS / "cries" / f"{p4(i)}.wav"
    if out.exists() and valid_wav(out): return
    ogg = ASSETS / "cries" / f".{p4(i)}.ogg"; tmp = out.with_suffix(".tmp.wav")
    try: download(CRIES.format("legacy", i), ogg, retries=2)       # the original cry, where one exists
    except RuntimeError: download(CRIES.format("latest", i), ogg)  # newer Pokémon only have the modern one
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(ogg), "-ac", "1", "-ar", "11025", "-c:a", "pcm_u8", str(tmp)], check=True)
    normalize_wav(tmp); os.replace(tmp, out); ogg.unlink()

JOBS = {"artwork": (artwork, LAST_POKEMON), "artwork_shiny": (lambda i: artwork(i, True), LAST_POKEMON),
        "sprites": (sprite, LAST_GEN1), "sprites_shiny": (lambda i: sprite(i, True), LAST_GEN1), "cries": (cry, LAST_CRY)}

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--only", choices=JOBS, help="fetch just one kind of asset")
    ap.add_argument("--range", help="limit to National Dex numbers, e.g. 1-151 or 25")
    ap.add_argument("--normalize", action="store_true", help="with --only cries: re-match the volume of the existing cry files")
    a = ap.parse_args()
    lo, hi = (map(int, a.range.split("-")) if a.range and "-" in a.range else (int(a.range),) * 2) if a.range else (1, LAST_POKEMON)
    if a.normalize:
        for i in range(lo, min(hi, LAST_CRY) + 1): normalize_wav(ASSETS / "cries" / f"{p4(i)}.wav")
        print("cries normalized"); return
    if "cries" in ([a.only] if a.only else JOBS) and not shutil.which("ffmpeg"): sys.exit("ffmpeg is needed for the cries (or use --only to skip them)")
    failed = []
    for kind, (fn, last) in JOBS.items():
        if a.only and a.only != kind: continue
        (ASSETS / kind).mkdir(parents=True, exist_ok=True)
        ids = list(range(lo, min(hi, last) + 1))
        with ThreadPoolExecutor(8) as ex:
            for i, err in zip(ids, ex.map(lambda i: _try(fn, i), ids)):
                if err: failed.append((kind, i, err))
        print(f"{kind}: {len(ids)} checked", flush=True)
    for kind, i, err in failed: print("FAILED", kind, i, err)
    sys.exit(1 if failed else 0)

def _try(fn, i):
    try: fn(i); return None
    except Exception as e: return str(e)[:80]

if __name__ == "__main__": main()
