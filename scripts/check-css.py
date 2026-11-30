#!/usr/bin/env python3
"""Guards against CSS class-name collisions between files (the cause of two real bugs: a scene rule `.bb{opacity:0}` hid
   the Poké Ball's bottom half, and a scene rule `.nb{position:absolute}` hid the nav buttons).
   A "bare" rule is one that is not scoped by an ancestor, e.g. `.nb` or `.nb.on` (as opposed to `.ball .bb`).
   Flags a class when
     1. two CSS files each have a plain `.class{...}` rule that sets the same property to different values (they silently
        fight; a later file that only ADDS other properties to a component is fine), or
     2. it has a scoped rule in a file that loads BEFORE a bare rule for the same class in another file (the bare rule can
        then override the scoped one, or leak onto elements that were never meant to get it).
   Fix: give scene/component-specific classes their own prefix (sc-…, tcard-…) or move the bare rule next to the other one.
   python3 scripts/check-css.py      -> exit code 1 if anything is flagged"""
import re, sys, collections
from _common import ROOT

SHARED = {"th"}                                   # deliberately shared chip style (base.css, pokedex-view.css, overlays.css)
STATE = {"on","up","hit","pop","in","go","fl","two","hide","off","ans","bad","sel","me","dim","sil","hid","rv","cheer","shake","spin",
         "wiggle","shiny","done","out","mono","sv","chop","peek","dn","rustle","zoom","shk","miss","cg","sn","un","cur","px","ok","mid","no",
         "leg","rare"}                            # state/modifier classes are toggled on one element, not owned by a file

def rules(text, ctx=""):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S); depth = 0; sel = body = ""; out = []
    for ch in text:
        if ch == "{":
            depth += 1
            if depth == 1: sel, body = body.strip(), ""; continue
        elif ch == "}":
            depth -= 1
            if depth == 0: out.append((sel, body)); body = ""; continue
        body += ch
    for sel, body in out:
        if sel.startswith(("@media", "@supports")): yield from rules(body, ctx + sel)
        elif not sel.startswith("@"):
            for s in sel.split(","): yield s.strip(), body

html = (ROOT / "index.html").read_text(encoding="utf-8")
order = re.findall(r'href="(css/[^"]+\.css)"', html)
bare = collections.defaultdict(set); scoped = collections.defaultdict(set)         # class -> {css file index}
plain = collections.defaultdict(dict)                                               # class -> {css file index: {property: value}}
decls = lambda body: {p.partition(":")[0].strip(): p.partition(":")[2].strip() for p in body.split(";") if ":" in p}
for k, f in enumerate(order):
    for sel, body in rules((ROOT / f).read_text(encoding="utf-8")):
        if re.fullmatch(r"\.[A-Za-z][\w-]*", sel): plain[sel[1:]].setdefault(k, {}).update(decls(body))
        parts = [t for t in re.split(r"\s*[>+~]\s*|\s+", sel) if t]
        if not parts: continue
        cls = re.findall(r"\.([A-Za-z][\w-]*)", parts[-1])
        for c in set(cls) - STATE:                  # `.pic.leg` only applies when .leg is also present, so it counts as scoped
            (bare if len(parts) == 1 and len(cls) == 1 else scoped)[c].add(k)

problems = []
for c in sorted(set(bare) | set(scoped)):
    if c in SHARED: continue
    files = sorted(plain[c])
    for a in range(len(files)):
        for b in range(a + 1, len(files)):
            clash = sorted(p for p in plain[c][files[a]] if p in plain[c][files[b]] and plain[c][files[a]][p] != plain[c][files[b]][p])
            if clash: problems.append(f".{c}: {order[files[a]]} and {order[files[b]]} set {clash} to different values")
    for ks in scoped[c]:
        if any(kb > ks for kb in bare[c]):
            problems.append(f".{c}: scoped rule in {order[ks]} loads before the bare rule in {order[max(bare[c])]}")
            break
if problems:
    print(f"{len(problems)} CSS class collision(s):"); [print(" -", p) for p in problems]; sys.exit(1)
print(f"OK: no class-name collisions across {len(order)} CSS files")
