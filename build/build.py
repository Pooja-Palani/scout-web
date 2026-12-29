#!/usr/bin/env python3
"""Static site generator for the Scout website.

    python3 build/build.py          # writes dist/
    python3 -m http.server -d dist  # preview at http://localhost:8000

Every page is server-rendered HTML at its real URL (handoff: SEO build requirements).
"""
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "build"))

import config  # noqa: E402
from components import sprite, icon, logo  # noqa: E402
import pages  # noqa: E402

# Replace before launch. The handoff does not give a domain yet.
SITE = os.environ.get("SCOUT_SITE_URL", "https://www.example.com")
# Keep noindex until the handoff's "Do not launch until" list is cleared.
PRELAUNCH = os.environ.get("SCOUT_PRELAUNCH", "1") == "1"

DIST = os.path.join(ROOT, "dist")
SRC = os.path.join(ROOT, "src")

NAV = [
    ("Product", [("Features", "/product/"), ("Knowledge graph", "/product/enterprise-knowledge-graph/"),
                 ("How it works", "/how-it-works/"), ("Integrations", "/integrations/")]),
    ("Solutions", [("Revenue leaders", "/solutions/revenue-leaders/"), ("AI and IT leaders", "/solutions/ai-it-leaders/"),
                   ("Revenue enablement", "/solutions/revenue-enablement/")]),
    ("Security", "/security/"),
    ("Customers", "/customers/financial-technology/"),
]

FOOTER = [
    ("Product", [("AI sales assistant features", "/product/"), ("Enterprise Knowledge Graph", "/product/enterprise-knowledge-graph/"),
                 ("How it works", "/how-it-works/"), ("A day with Scout", "/demo/"), ("CRM and sales integrations", "/integrations/")]),
    ("Solutions", [("For revenue leaders", "/solutions/revenue-leaders/"), ("For AI and IT leaders", "/solutions/ai-it-leaders/"),
                   ("For revenue enablement", "/solutions/revenue-enablement/"), ("Security", "/security/")]),
    ("Learn", [("Case study", "/customers/financial-technology/"), ("Compare sales AI tools", "/compare/"), ("FAQ", "/faq/"), ("Guides", "/resources/")]),
    ("Company", [("About us", "/about/"), ("Book a demo", "/book-a-demo/")]),
]


def cur(href, path):
    return ' aria-current="page"' if href == path else ""


def header(path):
    items, sheet = "", ""
    for k, entry in enumerate(NAV):
        label, target = entry
        if isinstance(target, list):
            mid = f"menu-{k}"
            active = any(h == path for _, h in target)
            links = "".join(f'<a href="{h}"{cur(h, path)}><strong>{l}</strong></a>' for l, h in target)
            ac = ' data-active="true"' if active else ""
            items += (f'<li class="nav-item"><button class="nav-link" type="button" aria-expanded="false" aria-controls="{mid}" data-menu{ac}>'
                      f'{label}{icon("chevron")}</button><div class="menu lg-thick" id="{mid}" hidden>{links}</div></li>')
            sheet += f'<h2 class="t-label muted">{label}</h2>' + "".join(f'<a href="{h}"{cur(h, path)}>{l}</a>' for l, h in target)
        else:
            items += f'<li><a class="nav-link" href="{target}"{cur(target, path)}>{label}</a></li>'
            sheet += f'<a href="{target}"{cur(target, path)}>{label}</a>'
    return f'''<header class="site-header" data-header>
<nav class="nav" aria-label="Main"><span class="nav__glass lg" aria-hidden="true"></span>
<a class="brand" href="/" aria-label="Scout home">{logo(30)}<span>Scout</span></a>
<ul class="nav-list" role="list">{items}</ul>
<div class="nav-cta"><a class="btn btn--primary" href="/book-a-demo/">Book a demo</a>
<button class="btn btn--secondary btn--icon nav-toggle" type="button" aria-expanded="false" aria-controls="sheet" aria-label="Menu" data-sheet-toggle>{icon("menu")}</button></div>
</nav>
<div class="sheet lg-thick" id="sheet" hidden data-lenis-prevent><nav aria-label="Main, mobile">{sheet}<a class="btn btn--primary btn--lg" href="/book-a-demo/">Book a demo</a></nav></div>
</header>'''


def footer(path):
    cols = ""
    for title, links in FOOTER:
        lis = "".join(f'<li><a href="{h}"{cur(h, path)}>{l}</a></li>' for l, h in links)
        cols += f'<div class="footer-col" data-reveal="footer"><h2>{title}</h2><ul role="list">{lis}</ul></div>'
    return f'''<footer class="site-footer lg"><div class="container">
<div class="footer-grid"><div class="footer-brand" data-reveal="footer"><a class="brand" href="/" aria-label="Scout home">{logo(30)}<span>Scout</span></a>
<p>Scout, the AI sales chief of staff</p></div>{cols}</div>
<div class="footer-legal"><span>Scout, the AI sales chief of staff</span><span aria-hidden="true">·</span><span>LaunchScout AI</span><span aria-hidden="true">·</span>
<span>Contact: <a href="mailto:{config.CONTACT_EMAIL}">{config.CONTACT_EMAIL}</a></span><span aria-hidden="true">·</span><span>Security: <a href="mailto:{config.CONTACT_EMAIL}">{config.CONTACT_EMAIL}</a></span><span aria-hidden="true">·</span>
<a href="/privacy/"{cur("/privacy/", path)}>Privacy policy</a><span aria-hidden="true">·</span><a href="/cookies/"{cur("/cookies/", path)}>Cookie policy</a><span aria-hidden="true">·</span><a href="/terms/"{cur("/terms/", path)}>Terms of use</a>
</div></div></footer>'''


def breadcrumb_ld(crumbs):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + h} for i, (n, h) in enumerate(crumbs)]}


HEAD_SCRIPT = """(function(){var d=document.documentElement;d.classList.remove('no-js');d.classList.add('js');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion-pending');
setTimeout(function(){d.classList.remove('motion-pending')},2500);}})();"""


def render(p):
    path = p["path"]
    canonical = SITE + (path if path != "/404.html" else "/")
    ld = list(p["jsonld"])
    if p["crumbs"]:
        ld.append(breadcrumb_ld(p["crumbs"]))
    ld_html = "".join(
        f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False).replace("{SITE}", SITE)}</script>' for x in ld)
    robots = '<meta name="robots" content="noindex">' if PRELAUNCH or path == "/404.html" else ""
    has3d = "data-mascot" in p["body"] or "data-graph" in p["body"]
    preload = '<link rel="modulepreload" href="/assets/js/scene.js">' if has3d else ""
    main = p["body"]
    return f'''<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{p["title"]}</title>
<meta name="description" content="{p["desc"]}">
{robots}
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Scout">
<meta property="og:title" content="{p["title"]}">
<meta property="og:description" content="{p["desc"]}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{SITE}/assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Scout: start the day knowing which customer is waiting on you">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FAFAFB">
<meta name="color-scheme" content="light">
<link rel="icon" href="/assets/img/favicon-32.png" type="image/png" sizes="32x32">
<link rel="icon" href="/assets/img/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<script>{HEAD_SCRIPT}</script>
<link rel="preload" href="/assets/fonts/funnel-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/scout.css">
<link rel="stylesheet" href="/assets/css/mock.css">
<script type="importmap">{{"imports":{{"three":"/assets/vendor/three.module.min.js"}}}}</script>
{preload}
<script defer src="/assets/vendor/gsap.min.js"></script>
<script defer src="/assets/vendor/ScrollTrigger.min.js"></script>
<script defer src="/assets/vendor/SplitText.min.js"></script>
<script defer src="/assets/vendor/lenis.min.js"></script>
<script defer src="/assets/js/motion.js"></script>
<script type="module" src="/assets/js/main.js"></script>
{ld_html}
</head>
<body>
{sprite()}
<div class="aura" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
<a class="skip-link" href="#main">Skip to main content</a>
{header(path)}
<main id="main" tabindex="-1">
{main}
</main>
{footer(path)}
<div class="sr-only" aria-live="polite" id="live"></div>
</body>
</html>
'''


# The build fails if an unfilled [PLACEHOLDER] would reach a visitor, in a page or in a script message
PLACEHOLDER = re.compile(r"\[[A-Z][^\]a-z]{2,}\]")


def check_placeholders():
    bad = []
    for base, _, files in os.walk(DIST):
        for f in files:
            if not f.endswith((".html", ".js")) or "vendor" in base:
                continue
            with open(os.path.join(base, f), encoding="utf-8") as fh:
                bad += [f"{os.path.relpath(os.path.join(base, f), DIST)}: {m}" for m in PLACEHOLDER.findall(fh.read())]
    if bad:
        sys.exit("Unfilled placeholders:\n  " + "\n  ".join(bad))


def out_file(path):
    if path.endswith(".html"):
        return os.path.join(DIST, path.lstrip("/"))
    return os.path.join(DIST, path.strip("/"), "index.html") if path != "/" else os.path.join(DIST, "index.html")


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    shutil.copytree(os.path.join(SRC, "assets"), os.path.join(DIST, "assets"))
    urls = []
    for fn in pages.ALL:
        p = fn()
        f = out_file(p["path"])
        os.makedirs(os.path.dirname(f), exist_ok=True)
        with open(f, "w", encoding="utf-8") as fh:
            fh.write(render(p))
        if p["path"] != "/404.html":
            urls.append(p["path"])
    sm = "".join(f"<url><loc>{SITE}{u}</loc></url>" for u in urls)
    with open(os.path.join(DIST, "sitemap.xml"), "w") as fh:
        fh.write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
    with open(os.path.join(DIST, "robots.txt"), "w") as fh:
        fh.write(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    check_placeholders()
    print(f"Built {len(urls)} pages + 404 into dist/ (site={SITE}, prelaunch={PRELAUNCH})")


if __name__ == "__main__":
    main()
