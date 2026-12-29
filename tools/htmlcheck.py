#!/usr/bin/env python3
"""Compares the visible text in "Scout website.html" (the content source) with the built pages.
Reports every line of source text that is missing from the matching page in dist/.
Usage: python3 tools/htmlcheck.py [-v]"""
import re, html, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = {"Main": "/", "Product": "/product/", "KnowledgeGraph": "/product/enterprise-knowledge-graph/",
         "HowItWorks": "/how-it-works/", "Demo": "/demo/", "Integrations": "/integrations/",
         "Revenue": "/solutions/revenue-leaders/", "AILeaders": "/solutions/ai-it-leaders/",
         "Enablement": "/solutions/revenue-enablement/", "Security": "/security/",
         "CaseStudy": "/customers/financial-technology/", "About": "/about/", "FAQ": "/faq/",
         "Resources": "/resources/", "GuideInfo": "/resources/reduce-sales-information-gathering/",
         "GuideCloud": "/resources/deploy-sales-ai-in-your-own-cloud/", "Compare": "/compare/", "Start": "/book-a-demo/"}
# Source lines the content owner has asked to remove (keep this list short and dated in the commit message)
# Source lines replaced or removed by the master spec of 29 December 2026 (one per line)
_SUP = os.path.join(ROOT, "tools", "superseded.txt")
SUPERSEDED = set(open(_SUP, encoding="utf-8").read().splitlines()) if os.path.exists(_SUP) else set()
# Fictional names the content owner has asked to change: source name -> site name
RENAMES = {"harbourline": "meridian", " (illustrative)": ""}
REMOVED = {"draft: confirm these early results, their measurement period and client approval before publishing",
           "confirm these early results, their measurement period and client approval before publishing", "draft"}
# Wireframe placeholders that the built illustrations replace
PLACEHOLDER = re.compile(r"^(scout )?screenshot\b")

norm = lambda t: re.sub(r"\s+", " ", html.unescape(t).replace("\u2019", "'").replace("\u2018", "'").replace("→", "")
                        .replace("\u00a0", " ").replace("\u201c", '"').replace("\u201d", '"')).strip(" .:·").lower()


def text_lines(s):
    s = re.sub(r"<(script|style|svg|header|footer)[\s\S]*?</\1>", " ", s)
    s = re.sub(r"<(?:span|p|div)[^>]*class=\"[^\"]*sr-only[^\"]*\"[^>]*>[\s\S]*?</(?:span|p|div)>", " ", s)
    s = re.sub(r"<[^>]+>", "\n", s)
    return [norm(x) for x in s.split("\n") if norm(x)]


src = open(os.path.join(ROOT, "Scout website.html"), encoding="utf-8").read()
blocks = re.split(r'<div class="page" id="p-', src)[1:]
total = 0
ALL_MISS = []
for b in blocks:
    pid = b.split('"', 1)[0]
    path = PAGES.get(pid)
    if not path:
        continue
    f = os.path.join(ROOT, "dist", path.strip("/"), "index.html") if path != "/" else os.path.join(ROOT, "dist", "index.html")
    built = open(f, encoding="utf-8").read()
    m = re.search(r"<main[\s\S]*?</main>", built)
    have = text_lines(m.group(0) if m else built)
    # Flat text with markup boundaries removed, so counters, chips and step numbers split across elements still match
    flat = lambda t: re.sub(r"[\s,.]+", " ", t).strip()
    body = m.group(0) if m else built
    body = re.sub(r"<(script|style|svg|header|footer)[\s\S]*?</\1>", " ", body)
    hay = flat(norm(re.sub(r"<[^>]+>", "", re.sub(r"</(p|li|h[1-6]|td|th|div|button|a)>", " ", body))))
    sm = re.search(r"<main[\s\S]*?</main>", b)
    want = text_lines(sm.group(0) if sm else b)
    for a, z in RENAMES.items():
        want = [w.replace(a, z) for w in want]
    miss = [w for w in dict.fromkeys(want) if w not in REMOVED and w not in SUPERSEDED and not PLACEHOLDER.match(w) and w not in have and flat(re.sub(r'^\d+\.\s*', '', w)) not in hay]
    total += len(miss)
    ALL_MISS += miss
    print(f"{path}: {len(miss)} missing")
    if miss and (len(sys.argv) > 1 or len(miss) < 15):
        for w in miss:
            print("   -", w[:140])
if "--write-superseded" in sys.argv:
    open(_SUP, "w", encoding="utf-8").write("\n".join(sorted(SUPERSEDED | set(ALL_MISS))) + "\n")
print("TOTAL missing", total)
