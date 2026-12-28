#!/usr/bin/env python3
"""Builds the small logo and icon files from src/brand/logo-source.svg using headless Chrome.
    python3 tools/make_icons.py
"""
import os, subprocess, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = "file://" + os.path.join(ROOT, "src/brand/logo-source.svg")
OUT = os.path.join(ROOT, "src/assets/img")
CH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

def shot(html, out, w, h, transparent=True):
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
        f.write(html); p = f.name
    args = [CH, "--headless=new", "--allow-file-access-from-files", "--hide-scrollbars", "--force-device-scale-factor=1",
            f"--window-size={w},{h}", f"--screenshot={out}", "file://" + p]
    if transparent: args.insert(2, "--default-background-color=00000000")
    subprocess.run(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    os.unlink(p)

def icon(name, size, pad=0.0, bg=None):
    inner = int(size * (1 - 2 * pad))
    bgc = f"background:{bg};" if bg else ""
    html = f'<body style="margin:0;{bgc}width:{size}px;height:{size}px;display:grid;place-items:center;overflow:hidden"><img src="{SRC}" style="width:{inner}px;height:{inner}px;object-fit:contain"></body>'
    shot(html, os.path.join(OUT, name), size, size, transparent=not bg)

icon("logo-96.png", 96, 0.02)          # header, footer, app mockups (shown at 20-30 px)
icon("favicon-32.png", 32, 0.0)
icon("icon-192.png", 192, 0.04)
icon("icon-512.png", 512, 0.04)        # structured data logo
icon("apple-touch-icon.png", 180, 0.16, "#FBFBFB")

og = f'''<body style="margin:0;width:1200px;height:630px;background:radial-gradient(60% 90% at 78% 40%,rgba(118,41,247,.55),transparent 70%),#020112;font-family:-apple-system,Helvetica,Arial;color:#F4F3FA;position:relative;overflow:hidden">
<div style="position:absolute;left:80px;top:78px;display:flex;align-items:center;gap:20px"><img src="{SRC}" style="width:84px"><span style="font-size:46px;font-weight:700;letter-spacing:-.01em">Scout</span></div>
<div style="position:absolute;left:80px;top:290px;font-size:68px;line-height:1.08;font-weight:600;letter-spacing:-.025em;width:760px">Less time gathering information.<br><span style="color:#B8B6CC">More time moving deals forward.</span></div>
<img src="{SRC}" style="position:absolute;right:90px;top:120px;width:330px;filter:drop-shadow(0 30px 60px rgba(118,41,247,.6))"></body>'''
shot(og, os.path.join(OUT, "og.png"), 1200, 630, transparent=False)
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)))
