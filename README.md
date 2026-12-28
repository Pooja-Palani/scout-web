# Scout website

Static, server-rendered site for Scout. Copy comes from `Scout website copy.md`, UI rules from `ui.md`, motion from `motion-guide.md`.

## Build and preview

Needs only Python 3 (no Node).

```sh
python3 build/build.py                 # writes dist/
python3 -m http.server 8765 -d dist    # open http://localhost:8765
```

Environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `SCOUT_SITE_URL` | `https://www.example.com` | Domain for canonical URLs, Open Graph and the sitemap. Set before launch |
| `SCOUT_PRELAUNCH` | `1` | Adds `noindex` to every page. Set to `0` at launch |

## Layout

| Path | What it holds |
| --- | --- |
| `build/pages.py` | All 18 pages and their copy, titles and meta descriptions |
| `build/components.py` | Shared components (hero, cards, tables, flows, stats, banner, CTA, mascot SVG, icons) |
| `build/mocks.py` | Product illustrations: Daily Brief, Meeting Prep, Inbox Assistant and smaller feature visuals |
| `build/build.py` | Layout, header, footer, SEO tags, structured data, sitemap and robots.txt |
| `src/assets/css/scout.css` | Design tokens and components from `ui.md` |
| `src/assets/css/mock.css` | Styles for the product illustrations |
| `src/assets/js/main.js` | Menus, mobile sheet, demo tabs, form validation, lazy 3D loading |
| `src/assets/js/motion.js` | GSAP entrance motion |
| `src/assets/js/scene.js` | three.js scenes: the Scout mascot and the knowledge graph |
| `src/assets/vendor/` | three.js 0.188.0, GSAP 3.15.1 (ScrollTrigger, SplitText) |
| `src/assets/fonts/` | Bricolage Grotesque, Geist and Geist Mono (SIL OFL, licenses included) |
| `tools/cdp.py`, `tools/checks.py` | Local QA through headless Chrome: screenshots, axe, keyboard checks |

## QA

With the preview server running:

```sh
python3 tools/checks.py                                    # menus, tabs, form, mobile sheet, reduced motion
python3 tools/cdp.py axe http://localhost:8765/ --reduce   # axe-core, needs /tmp/axe.min.js
python3 tools/cdp.py shot http://localhost:8765/ out.png --full
```

## Before launch

The handoff's "Do not launch until" list still applies. Placeholders stay visible as highlighted `[BRACKETED]` text. The demo form validates input but has no backend: set `data-endpoint` on `#demo-form` in `build/pages.py` to a working endpoint.
