"""Small helpers shared by the scripts (paths, safe downloads)."""
import os, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # project root
CACHE = ROOT / "scripts" / ".cache"                      # downloaded source files (git-ignored)
ASSETS = ROOT / "assets"
DATA = ROOT / "data"
LAST_POKEMON = 1025                                      # National Dex size used by the game
LAST_GEN1 = 151
LAST_CRY = LAST_POKEMON                                   # cries exist for every Pokémon

def p4(i):                                               # file naming: 0001, 0025, 1025 ...
    return f"{i:04d}"

def download(url, dest, retries=4, timeout=20):
    """Download to a temp file, then rename: an interrupted run can never leave a half-written file."""
    dest = Path(dest); dest.parent.mkdir(parents=True, exist_ok=True)
    last = None
    for _ in range(retries):
        try:
            data = urllib.request.urlopen(url, timeout=timeout).read()
            tmp = dest.with_suffix(dest.suffix + ".tmp"); tmp.write_bytes(data); os.replace(tmp, dest)
            return dest
        except Exception as e:
            last = e
    raise RuntimeError(f"download failed: {url} ({last})")
