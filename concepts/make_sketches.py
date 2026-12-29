#!/usr/bin/env python3
"""Three static concept sketches of Scout the beagle puppy (master spec Part 5). Mani picks one before any 3D work.
    python3 concepts/make_sketches.py
"""
import os
import sys

HERE0 = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE0), "build"))
from mascot import sit, tilt, scent  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
SKETCHES = [("a-sitting", "A. Sitting, alert", sit), ("b-head-tilt", "B. Head tilt, raised paw", tilt), ("c-scent-tracker", "C. Scent tracker, standing", scent)]


def svg(body, label):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="{label}">{body}</svg>'


for name, label, fn in SKETCHES:
    with open(os.path.join(HERE, name + ".svg"), "w") as f:
        f.write(svg(fn(), "Scout, a beagle puppy mascot. " + label))
cards = "".join(f'<figure><img src="{n}.svg" alt=""><figcaption>{label}</figcaption></figure>' for n, label, _ in SKETCHES)
with open(os.path.join(HERE, "index.html"), "w") as f:
    f.write('<!doctype html><meta charset="utf-8"><title>Scout puppy concepts</title><style>body{margin:0;background:#FAFAFB;font:18px system-ui;color:#14121F;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:24px}'
            'figure{margin:0;background:#fff;border:1px solid #DDDBE4;border-radius:12px;padding:16px;text-align:center}img{width:100%}</style>' + cards)
print("wrote concepts/")
