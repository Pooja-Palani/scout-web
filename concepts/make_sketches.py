#!/usr/bin/env python3
"""Three static concept sketches of Scout the beagle puppy (master spec Part 5). Mani picks one before any 3D work.
    python3 concepts/make_sketches.py
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
TAN, TAN_D, WHITE, BROWN, BROWN_D, INK, VIOLET = "#D69A5B", "#B87C41", "#FBF7F1", "#6B4128", "#4E2E1C", "#1B1420", "#7629F7"


def tag(x, y):
    """Violet collar tag with the Scout chevrons."""
    return (f'<circle cx="{x}" cy="{y}" r="13" fill="{WHITE}" stroke="{VIOLET}" stroke-width="3"/>'
            f'<path d="M{x-6} {y-5}l6 4 6-4M{x-6} {y+2}l6 4 6-4" fill="none" stroke="{VIOLET}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')


def head(cx, cy, tilt=0, squint=False):
    eye = (lambda x: f'<path d="M{x-8} {cy-6}q8-8 16 0" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>') if squint else \
          (lambda x: f'<ellipse cx="{x}" cy="{cy-6}" rx="8" ry="10" fill="{INK}"/><circle cx="{x+3}" cy="{cy-10}" r="3" fill="#fff"/>')
    ear = lambda s: (f'<path d="M{cx+s*48} {cy-52}C{cx+s*96} {cy-58} {cx+s*108} {cy+8} {cx+s*92} {cy+52}C{cx+s*84} {cy+72} {cx+s*60} {cy+66} {cx+s*56} {cy+40}'
                     f'C{cx+s*52} {cy+8} {cx+s*44} {cy-20} {cx+s*48} {cy-52}Z" fill="{BROWN}"/>')
    return (f'<g transform="rotate({tilt} {cx} {cy+60})">'
            f'<ellipse cx="{cx}" cy="{cy}" rx="76" ry="68" fill="{TAN}"/>'
            f'<path d="M{cx-12} {cy-66}C{cx-6} {cy-20} {cx-18} {cy+2} {cx-40} {cy+22}C{cx-52} {cy+50} {cx-24} {cy+68} {cx} {cy+68}'
            f'C{cx+24} {cy+68} {cx+52} {cy+50} {cx+40} {cy+22}C{cx+18} {cy+2} {cx+6} {cy-20} {cx+12} {cy-66}Z" fill="{WHITE}"/>'
            f'{ear(-1)}{ear(1)}{eye(cx-32)}{eye(cx+32)}'
            f'<path d="M{cx-13} {cy+18}q13-9 26 0q-3 14-13 15q-10-1-13-15Z" fill="{INK}"/>'
            f'<path d="M{cx} {cy+33}v8M{cx-14} {cy+44}q7 7 14-3q7 10 14 3" fill="none" stroke="{BROWN_D}" stroke-width="3" stroke-linecap="round"/></g>')


def collar(cx, y):
    return f'<path d="M{cx-48} {y}q48 24 96 0" fill="none" stroke="{VIOLET}" stroke-width="14" stroke-linecap="round"/>{tag(cx, y+24)}'


def paw(x, y, w=26):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="17" fill="{WHITE}"/>'
            f'<path d="M{x-8} {y+4}v10M{x+8} {y+4}v10" stroke="#D9CFC2" stroke-width="2.5" stroke-linecap="round"/>')


def shadow(y=384, rx=120):
    return f'<ellipse cx="200" cy="{y}" rx="{rx}" ry="10" fill="{VIOLET}" opacity=".10"/>'


def sit():
    """A: sitting, facing front, calm and alert."""
    return (shadow() +
            f'<path d="M262 340C310 338 318 292 300 268" fill="none" stroke="{TAN}" stroke-width="24" stroke-linecap="round"/>'
            f'<circle cx="300" cy="268" r="12" fill="{WHITE}"/>'
            f'<path d="M132 372C112 300 140 220 200 220C260 220 288 300 268 372Z" fill="{TAN}"/>'
            f'<path d="M172 236C156 280 160 340 172 372H228C240 340 244 280 228 236Z" fill="{WHITE}"/>'
            f'<ellipse cx="136" cy="352" rx="34" ry="28" fill="{TAN_D}"/><ellipse cx="264" cy="352" rx="34" ry="28" fill="{TAN_D}"/>'
            f'<path d="M180 300v68M220 300v68" stroke="{WHITE}" stroke-width="28" stroke-linecap="round"/>'
            + paw(176, 374, 22) + paw(224, 374, 22) + head(200, 150) + collar(200, 208))


def tilt():
    """B: head tilt with one raised paw (the greeting)."""
    return (shadow() +
            f'<path d="M140 344C92 340 82 296 104 270" fill="none" stroke="{TAN}" stroke-width="24" stroke-linecap="round"/>'
            f'<circle cx="104" cy="270" r="12" fill="{WHITE}"/>'
            f'<path d="M134 372C116 300 142 224 200 224C258 224 286 300 266 372Z" fill="{TAN}"/>'
            f'<path d="M174 240C160 282 164 340 174 372H226C238 340 240 282 226 240Z" fill="{WHITE}"/>'
            f'<ellipse cx="140" cy="352" rx="34" ry="28" fill="{TAN_D}"/><ellipse cx="260" cy="352" rx="34" ry="28" fill="{TAN_D}"/>'
            f'<path d="M184 300v68" stroke="{WHITE}" stroke-width="28" stroke-linecap="round"/>' + paw(180, 374, 22) +
            f'<path d="M230 292C262 300 282 282 288 256" fill="none" stroke="{WHITE}" stroke-width="28" stroke-linecap="round"/>' + paw(292, 248, 22)
            + head(196, 150, tilt=-13) + collar(198, 214))


def scent():
    """C: standing three-quarter, nose forward, tail up: a scent tracker at work."""
    leg = lambda x, c: f'<path d="M{x} 300v66" stroke="{c}" stroke-width="28" stroke-linecap="round"/>' + paw(x+3, 374, 20)
    return (shadow(rx=140) +
            f'<path d="M300 268C340 248 344 204 330 176" fill="none" stroke="{TAN}" stroke-width="22" stroke-linecap="round"/>'
            f'<circle cx="330" cy="176" r="11" fill="{WHITE}"/>'
            + leg(292, TAN_D) + leg(190, TAN_D) +
            f'<path d="M122 262C150 232 280 232 308 268C326 300 300 334 250 336H168C124 332 100 292 122 262Z" fill="{TAN}"/>'
            f'<path d="M206 244C244 232 296 244 308 274C276 290 228 284 206 244Z" fill="{BROWN}"/>'
            f'<path d="M130 290C150 330 214 342 262 332C230 312 176 314 150 270Z" fill="{WHITE}"/>'
            + leg(148, WHITE) + leg(264, WHITE) + head(136, 186, tilt=6, squint=True) + collar(142, 250))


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
