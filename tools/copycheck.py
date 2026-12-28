#!/usr/bin/env python3
"""Compares "Scout website copy.md" with the built pages. Reports copy lines missing from a page,
and visible text on a page that is not in the copy file."""
import re, html, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
md = open(os.path.join(ROOT, "Scout website copy.md"), encoding="utf-8").read()
norm = lambda t: re.sub(r"\s+", " ", html.unescape(t).replace("\u2019", "'").replace("→", "").replace("\u00a0", " ")).strip(" .:·").lower()

def strip_md(l):
    l = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", l)       # links
    l = re.sub(r"^#+\s*|^\s*[-*]\s+|\*\*", "", l)
    return l.strip()

pages = re.split(r"\n# Page: ", md)
hdr = pages[0]; pages = pages[1:]
def page_text(path):
    f = os.path.join(ROOT, "dist", path.strip("/"), "index.html") if path != "/" else os.path.join(ROOT, "dist", "index.html")
    s = open(f, encoding="utf-8").read()
    s = re.sub(r"<(script|style|svg)[\s\S]*?</\1>", " ", s)
    m = re.search(r"<main[\s\S]*?</main>", s); s = m.group(0) if m else s
    s = re.sub(r"<(?:span|p|div)[^>]*class=\"[^\"]*sr-only[^\"]*\"[^>]*>[\s\S]*?</(?:span|p|div)>", " ", s)
    s = re.sub(r"<[^>]+>", "\n", s)
    return [norm(x) for x in s.split("\n") if norm(x)]

total_missing = total_extra = 0
for blk in pages:
    path = blk.split("\n", 1)[0].strip()
    lines = [x for x in blk.split("\n")[1:]]
    copy = []
    for l in lines:
        if re.match(r"^(Title tag|Meta description):", l) or l.strip() in ("---", "") or re.match(r"^\|[\s\-|]+\|$", l.strip()):
            continue
        if l.strip().startswith("|"):
            copy += [strip_md(c) for c in l.strip().strip("|").split("|") if strip_md(c)]
        elif l.strip() in ("→",): continue
        else:
            # split "[Book a demo](/x) [See ..](/y)" style lines into separate items
            parts = re.findall(r"\[[^\]]+\]\([^)]*\)", l)
            if parts and len(re.sub(r"\[[^\]]+\]\([^)]*\)", "", l).strip()) == 0:
                copy += [strip_md(p) for p in parts]
            else:
                copy.append(strip_md(l))
    try:
        built = page_text(path)
    except FileNotFoundError:
        print("NO PAGE", path); continue
    sq = lambda t: re.sub(r"[^a-z0-9%]+", "", t)
    blob = sq(" ".join(built))
    def present(c):
        c = re.sub(r"^\d+\.\s+", "", c)                       # "1. Connect" is a numbered badge
        c = re.sub(r"^[^:]{0,40}\(([^)]+)\):\s*", "", c) if c.startswith(("Morning","Before the call","After the call","Deal update","Ask anything","Next morning")) else c
        c = re.sub(r"^(Maya asks|Scout answers( \(illustrative\))?):\s*", "", c)
        return sq(norm(c)) in blob
    spec = ("Header", "Footer", "Interactive walkthrough steps", "Scout screenshot:", "Screenshot:")
    missing = [c for c in copy if norm(c) and not c.startswith(spec) and not present(c) and not c.startswith("/ ")]
    cn = " | ".join(norm(c) for c in copy)
    chrome = {"skip to main content", "scout", "home", "/"}
    extra = [b for b in built if b not in cn and b not in chrome and len(b) > 2]
    total_missing += len(missing); total_extra += len(extra)
    print(f"\n{path}  copy lines {len(copy)}  missing {len(missing)}  extra text {len(extra)}")
    for m in missing: print("   MISSING:", m[:110])
    for e in extra[:40]: print("   EXTRA:  ", e[:110])
print(f"\nTOTAL missing {total_missing}, extra {total_extra}")
