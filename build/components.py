"""Shared UI components. Every page is built from these so the UI stays consistent (ui.md)."""
import re

# ---------------------------------------------------------------- icons
ICONS = {
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "chevron": '<path d="M6 9l6 6 6-6"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "check": '<path d="M5 12.5l4.5 4.5L19 7"/>',
    "x": '<path d="M6 6l12 12M18 6L6 18"/>',
    "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    "calendar": '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/>',
    "chat": '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    "file": '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    "book": '<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6"/><path d="M8 7h7"/>',
    "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    "building": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
    "shield": '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    "lock": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    "cloud": '<path d="M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.6 1.5A3.75 3.75 0 0 1 17.5 18z"/>',
    "layers": '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    "sliders": '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    "sparkle": '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    "graph": '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.2 7.6l2.6 8M15.8 7.6l-2.6 8M8.5 6h7"/>',
    "refresh": '<path d="M20 11a8 8 0 0 0-14.3-4.8L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.8L20 16M20 20v-4h-4"/>',
    "search": '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    "up": '<path d="M12 19V5M6 11l6-6 6 6"/>',
    "bell": '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
    "thumb": '<path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>',
    "flag": '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    "pause": '<path d="M9 6v12M15 6v12"/>',
    "play": '<path d="M8 5l11 7-11 7z"/>',
    "alert": '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    "target": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    "check-circle": '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
    "lifebuoy": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>',
    "database": '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    "briefcase": '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    "trend": '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    "zap": '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    "user-check": '<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 12-4.9M16 18l2 2 4-4"/>',
    "route": '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
    "inbox": '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6z"/>',
    "cpu": '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
    "eye": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    "list-check": '<path d="M11 6h9M11 12h9M11 18h9M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    "compass": '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    "seedling": '<path d="M12 21v-9M12 12c0-4 3-7 8-7 0 4-3 7-8 7zM12 14c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z"/>',
    "grip": '<circle cx="9" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="18" r="1"/>',
    "external": '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
}


def sprite():
    syms = "".join(f'<symbol id="i-{k}" viewBox="0 0 24 24">{v}</symbol>' for k, v in ICONS.items())
    return f'<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">{syms}</svg>'


def icon(name, cls="icon"):
    return f'<svg class="{cls}" aria-hidden="true" focusable="false"><use href="#i-{name}"/></svg>'


def micon(name):
    return icon(name, "m-ico")


def logo(size=30):
    return f'<img class="logo-mark" src="/assets/img/logo-96.png" width="{size}" height="{size}" alt="" decoding="async">'


_PH = re.compile(r"\[([A-Z][A-Z0-9 ,'\u2019&;:\-]{2,})\]")


def placeholders(html):
    """Wrap [BRACKETED] placeholders from the handoff so they stay visible (ui.md 13)."""
    return _PH.sub(r'<span class="ph">[\1]</span>', html)


# ---------------------------------------------------------------- mascot (static SVG, also the WebGL fallback)
def mascot_svg(uid="m", size=None, cls=""):
    s = f' width="{size}" height="{size}"' if size else ""
    return f'''<svg class="{cls}" viewBox="0 0 200 220"{s} aria-hidden="true" focusable="false">
<defs>
<radialGradient id="{uid}-body" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#C9A8FF"/><stop offset=".45" stop-color="#7629F7"/><stop offset="1" stop-color="#3A0C94"/></radialGradient>
<radialGradient id="{uid}-visor" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#2A1F55"/><stop offset="1" stop-color="#07041A"/></radialGradient>
<radialGradient id="{uid}-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#EDE3FF"/><stop offset="1" stop-color="#EDE3FF" stop-opacity="0"/></radialGradient>
<linearGradient id="{uid}-ear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6DAFF"/><stop offset="1" stop-color="#9C73F2"/></linearGradient>
</defs>
<ellipse cx="100" cy="212" rx="46" ry="6" fill="#7629F7" opacity=".25"/>
<line x1="100" y1="34" x2="100" y2="14" stroke="#B9A3E8" stroke-width="4" stroke-linecap="round"/>
<circle cx="100" cy="12" r="14" fill="url(#{uid}-glow)" opacity=".8"/>
<circle cx="100" cy="12" r="6" fill="#D9C6FF"/>
<rect x="18" y="66" width="20" height="40" rx="10" fill="url(#{uid}-ear)"/>
<rect x="162" y="66" width="20" height="40" rx="10" fill="url(#{uid}-ear)"/>
<ellipse cx="100" cy="88" rx="72" ry="58" fill="url(#{uid}-body)"/>
<ellipse cx="78" cy="52" rx="30" ry="12" fill="#fff" opacity=".28"/>
<rect x="44" y="62" width="112" height="56" rx="28" fill="url(#{uid}-visor)"/>
<rect x="72" y="76" width="14" height="24" rx="7" fill="#EDE3FF"/>
<rect x="114" y="76" width="14" height="24" rx="7" fill="#EDE3FF"/>
<path d="M90 106q10 7 20 0" fill="none" stroke="#EDE3FF" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="100" cy="172" rx="44" ry="34" fill="url(#{uid}-body)"/>
<ellipse cx="50" cy="168" rx="11" ry="20" fill="url(#{uid}-body)" transform="rotate(20 50 168)"/>
<ellipse cx="150" cy="168" rx="11" ry="20" fill="url(#{uid}-body)" transform="rotate(-20 150 168)"/>
<path d="M88 162l12 8 12-8M88 172l12 8 12-8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>
</svg>'''


# ---------------------------------------------------------------- primitives
def btn(label, href, variant="primary", arrow=False, lg=False, attrs=""):
    cls = f"btn btn--{variant}" + (" btn--lg" if lg else "")
    a = icon("arrow", "icon icon--arrow") if arrow else ""
    return f'<a class="{cls}" href="{href}"{attrs}>{label}{a}</a>'


def actions(ctas, center=False, lg=False):
    """ctas: list of (label, href). First is Primary, second is Secondary (ui.md 5)."""
    out = [btn(label, href, "primary" if i == 0 else "secondary", arrow=(i == 0), lg=lg) for i, (label, href) in enumerate(ctas)]
    c = " actions--center" if center else ""
    return f'<div class="actions{c}">{"".join(out)}</div>'


def link_arrow(label, href, extra=""):
    label = label.replace(" →", "").replace("→", "").strip()
    return f'<a class="link-arrow{extra}" href="{href}">{label}{icon("arrow")}</a>'


def section_head(h2, intro=None, eyebrow=None, center=False, reveal=True):
    """Editorial head: label and title on the left, intro on the right (stacks on small screens)."""
    e = f'<p class="label eyebrow">{eyebrow}</p>' if eyebrow else ""
    r = ' data-reveal="words"' if reveal else ""
    i = f'<p class="t-body-lg head__intro" data-reveal="fade">{intro}</p>' if intro else ""
    mod = "head--center" if center else ("head--split" if intro else "")
    return f'<div class="head {mod}"><div class="head__title">{e}<h2 class="t-title-1"{r}>{h2}</h2></div>{i}</div>'


def section(inner, cls="section", attrs=""):
    return f'<section class="{cls}"{attrs}><div class="container">{inner}</div></section>'


# ---------------------------------------------------------------- hero
def breadcrumbs(crumbs):
    items = []
    for i, (label, href) in enumerate(crumbs):
        if i == len(crumbs) - 1:
            items.append(f'<li><span aria-current="page">{label}</span></li>')
        else:
            items.append(f'<li><a href="{href}">{label}</a></li>')
    return f'<nav class="breadcrumbs" aria-label="Breadcrumb" data-hero-anim><ol>{"".join(items)}</ol></nav>'


def hero(eyebrow, h1, intro, ctas=None, visual=None, crumbs=None, note=None, home=False):
    bc = breadcrumbs(crumbs) if crumbs else ""
    e = f'<p class="label eyebrow" data-hero-anim>{eyebrow}</p>' if eyebrow else ""
    i = f'<p class="t-body-lg hero__intro" data-hero-anim>{intro}</p>' if intro else ""
    a = actions(ctas, lg=True).replace('class="actions', 'data-hero-anim class="actions hero__actions', 1) if ctas else ""
    n = f'<div class="note note--warn" data-hero-anim>{icon("alert")}<p>{note}</p></div>' if note else ""
    grid = "hero__grid hero__grid--split" if visual else "hero__grid"
    vis = f'<div class="hero__visual" data-hero-visual>{visual}</div>' if visual else ""
    kind = "hero--home" if home else "hero--page"
    return f'''<section class="hero {kind}" data-hero>
<div class="container"><div class="{grid}">
<div class="hero__copy">{bc}{e}<h1 class="t-display" data-hero-title>{h1}</h1>{i}{a}{n}</div>{vis}
</div></div></section>'''


def mascot_stage(say_meta, say_text):
    """Scout, the 3D mascot, saying one line from the Daily Brief."""
    return f'''<div class="stage stage--hero" data-mascot>
<div class="stage__floor" aria-hidden="true"></div>
<div class="stage__art" role="img" aria-label="Scout, the mascot, gathering context from glass cards for email, calendar, CRM, calls and service tickets">{mascot_svg("hero", cls="stage__poster")}</div>
<div class="say lg" data-say><div class="say__meta"><span class="say__dot" aria-hidden="true"></span><span class="label">{say_meta}</span></div><p><span class="sr-only">{say_text}</span><span data-say-text aria-hidden="true">{say_text}</span></p></div>
<button class="stage__hit" type="button" aria-label="Wave hello to Scout" data-wave></button>
</div>'''


def graph_stage(labels=None):
    return f'''<div class="stage stage--hero" data-graph>
<div class="stage__art" role="img" aria-label="A 3D Enterprise Knowledge Graph: a Harbourline renewal deal at the centre, linked to a person, an account, an email, a call, a commitment and content. A question travels from the deal to the playbook rule and on to the approver.">
{graph_poster()}</div>
</div>'''


def graph_poster():
    import math
    pts = [(100 + 70 * math.cos(k / 6 * math.tau - math.pi / 2), 100 + 70 * math.sin(k / 6 * math.tau - math.pi / 2)) for k in range(6)]
    edges = "".join(f'<line x1="100" y1="100" x2="{x:.1f}" y2="{y:.1f}"/>' for x, y in pts)
    ring = "".join(f'<line x1="{pts[k][0]:.1f}" y1="{pts[k][1]:.1f}" x2="{pts[(k+1)%6][0]:.1f}" y2="{pts[(k+1)%6][1]:.1f}"/>' for k in range(6))
    nodes = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7"/>' for x, y in pts)
    return (f'<svg class="stage__poster" viewBox="0 0 200 200" aria-hidden="true"><g stroke="#7629F7" stroke-opacity=".35" stroke-width="1">{edges}{ring}</g>'
            f'<g fill="#fff" stroke="#7629F7" stroke-width="1.5">{nodes}</g><circle cx="100" cy="100" r="12" fill="#7629F7"/></svg>')


# ---------------------------------------------------------------- assemble: scattered context becomes one brief
def assemble(window_html, label, frags, caption):
    fr = "".join(
        f'<div class="frag lg-thick" aria-hidden="true" data-frag><span class="label eyebrow">{src}</span><p>{txt}</p></div>'
        for src, ic, txt in frags)
    return f'''<section class="assemble" aria-label="How Scout assembles a brief" data-assemble><div class="container">
<div class="assemble__stage">{fr}<div class="assemble__window" data-assemble-window>{figure(window_html, label)}</div></div>
<p class="assemble__caption t-callout" data-reveal="fade">{caption}</p></div></section>'''


# ---------------------------------------------------------------- blocks
def cards(items, cols=3, icons=None, role=False, visuals=None):
    out = []
    for k, it in enumerate(items):
        h3, text = it[0], it[1]
        link = it[2] if len(it) > 2 else None
        cls = "card lg" + (" card--link" if link else "") + (" card--role" if role else "")
        top = f'<div class="card__top"><span class="label">{k + 1:02d}</span></div>'
        vis = f'<div class="card__visual shot">{visuals[k]}</div>' if visuals and visuals[k] else ""
        if vis:
            top = ""
        lk = link_arrow(link[0], link[1], " stretch") if link else ""
        out.append(f'<article class="{cls}" data-reveal="card" data-sheen>{vis}{top}<h3>{h3}</h3><p>{text}</p>{lk}</article>')
    return f'<div class="grid grid--{cols}">{"".join(out)}</div>'


def _cell_chips(v):
    parts = [p.strip() for p in v.split(",") if p.strip()]
    if len(parts) < 2:
        return v
    inner = '<span class="sr-only">, </span>'.join(f'<span class="chip">{p}</span>' for p in parts)
    return f'<span class="chips">{inner}</span>'


def table(caption, headers, rows, row_header=True, scout_col=None, note=None, chips_col=None, cls=""):
    th = ""
    for k, h in enumerate(headers):
        c = ' class="col-scout"' if scout_col == k else ""
        th += f'<th scope="col"{c}>{h}</th>' if h else '<td aria-hidden="true"></td>'
    body = ""
    for r in rows:
        cells = ""
        for k, v in enumerate(r):
            c = ' class="col-scout"' if scout_col == k else ""
            if chips_col == k:
                v = _cell_chips(v)
            cells += f'<th scope="row"{c}>{v}</th>' if (k == 0 and row_header) else f"<td{c}>{v}</td>"
        body += f"<tr>{cells}</tr>"
    n = f'<p class="table-note">{note}</p>' if note else ""
    return (f'<div class="table-wrap lg {cls}" role="region" aria-label="{caption}" tabindex="0" data-reveal="fade" data-lenis-prevent-horizontal>'
            f'<table><caption class="sr-only">{caption}</caption><thead><tr>{th}</tr></thead><tbody>{body}</tbody></table></div>{n}')


def flow(items, numbered=True, caption=None, label=None):
    n = len(items)
    lis = []
    for k, (title, text) in enumerate(items):
        badge = f'<span class="flow__num" aria-hidden="true">{k + 1:02d}</span>'
        lis.append(f'<li class="flow__item lg" data-reveal="card">{badge}<h3>{title}</h3><p>{text}</p></li>')
    al = f' aria-label="{label}"' if label else ""
    plain = "" if numbered else " flow--plain"
    cap = f'<p class="flow-caption" data-reveal="fade">{caption}</p>' if caption else ""
    return f'<div style="position:relative"><span class="flow__track" aria-hidden="true"><i data-track></i></span><ol class="flow{plain}" role="list" style="--n:{n}"{al}>{"".join(lis)}</ol></div>{cap}'


# ---------------------------------------------------------------- metrics: each result drawn, not just printed
def _viz_dots():
    # 200 dots, each about 10 reps. 160 lit = 80%.
    out = []
    for i in range(200):
        x, y = (i % 25) * 13 + 6, (i // 25) * 15 + 6
        cls = "dot-on" if i < 160 else "dot-off"
        out.append(f'<circle class="{cls}" cx="{x}" cy="{y}" r="4.2" data-dot/>')
    return f'<svg viewBox="0 0 326 120" preserveAspectRatio="xMinYMax meet">{"".join(out)}</svg>'


def _viz_hours():
    return ('<div class="hours"><div class="hours__row"><span class="label">Before</span><span class="hours__bar"><i style="width:82%" data-grow-x></i></span></div>'
            '<div class="hours__row"><span class="label">With Scout</span><span class="hours__bar"><i style="width:56%" data-grow-x></i><b style="width:24%" data-grow-x>+3 h</b></span></div></div>')


def _viz_spark():
    pts = [(0, 92), (40, 88), (80, 90), (120, 80), (160, 70), (200, 60), (240, 46), (280, 34), (320, 24)]
    d = "M" + " L".join(f"{x} {y}" for x, y in pts)
    area = d + " L320 120 L0 120 Z"
    return (f'<svg viewBox="0 0 330 120" preserveAspectRatio="none"><defs><linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="#7629F7" stop-opacity=".28"/><stop offset="1" stop-color="#7629F7" stop-opacity="0"/></linearGradient></defs>'
            f'<line class="spark-base" x1="0" y1="92" x2="330" y2="92"/><path class="spark-area" d="{area}" data-fade/>'
            f'<path class="spark-line" d="{d}" data-draw/><circle class="spark-dot" cx="320" cy="24" r="6" data-pop/>'
            f'<g class="spark-tag" data-pop><rect x="248" y="-6" width="56" height="22" rx="11"/><text x="276" y="9" text-anchor="middle">+30%</text></g></svg>')


def metrics(caption, items, link=None):
    vizzes = [_viz_dots(), _viz_hours(), _viz_spark()]
    tiles = ""
    for k, (num, label) in enumerate(items):
        m = re.search(r"(\d[\d,]*)", num)
        if m:
            pre, val, suf = num[: m.start()], m.group(1), num[m.end():]
            anim = f'<span aria-hidden="true">{pre}<span data-count="{val.replace(",", "")}">{val}</span>{suf}</span>'
        else:
            anim = f'<span aria-hidden="true">{num}</span>'
        tiles += (f'<div class="metric lg" data-reveal="card" data-metric data-sheen><div class="metric__viz" aria-hidden="true">{vizzes[k % 3]}</div>'
                  f'<p class="stat-num"><span class="sr-only">{num}</span>{anim}</p><p class="metric__label">{label}</p></div>')
    lk = link_arrow(link[0], link[1]) if link else ""
    return (f'<div class="metrics"><div class="metrics__top"><p class="label">{caption}</p>{lk}</div>'
            f'<div class="metrics__grid">{tiles}</div></div>')


# ---------------------------------------------------------------- knowledge graph story (home)
def _kg_node(id_, typ, text, x, y, cls="", initials="", r=22):
    inner = (f'<text class="kgn-i" y="4.5" text-anchor="middle">{initials}</text>' if initials
             else f'<circle class="kgn-dot" r="{r * 0.26:.1f}"/>')
    return (f'<g class="kgn {cls}" data-node="{id_}" transform="translate({x} {y})">'
            f'<circle class="kgn-halo" r="{r + 6}"/><circle class="kgn-orb" r="{r}"/>'
            f'<ellipse class="kgn-spec" cx="{-r * 0.22:.1f}" cy="{-r * 0.5:.1f}" rx="{r * 0.58:.1f}" ry="{r * 0.3:.1f}"/>{inner}'
            f'<text class="kgn-t" y="{r + 17}" text-anchor="middle">{typ}</text>'
            f'<text class="kgn-v" y="{r + 33}" text-anchor="middle">{text}</text></g>')


def kg_story(items, link):
    """Home: how the graph works. 1 entities and relationships form, 2 a question walks the graph to an answer, 3 it all sits in your cloud."""
    P = {"deal": (270, 268), "maya": (104, 128), "ana": (436, 112), "acct": (462, 262), "promise": (74, 270),
         "email": (112, 404), "call": (430, 404), "rule": (196, 494), "appr": (392, 494)}
    out_nodes = [
        _kg_node("maya", "PERSON · YOU", "Maya Chen", *P["maya"], "kgn--s1 kgn--person", "MC", 24),
        _kg_node("ana", "PERSON", "Ana Ruiz", *P["ana"], "kgn--s1 kgn--person", "AR", 24),
        _kg_node("acct", "ACCOUNT", "Harbourline", *P["acct"], "kgn--s1"),
        _kg_node("promise", "COMMITMENT", "Options by Monday", *P["promise"], "kgn--s1"),
        _kg_node("email", "EMAIL", "Renewal pricing?", *P["email"], "kgn--s1"),
        _kg_node("call", "CALL", "Budget moves to April", *P["call"], "kgn--s1"),
        _kg_node("rule", "PLAYBOOK RULE", "Over 10% needs a director", *P["rule"], "kgn--s2 kgn--rule"),
        _kg_node("appr", "APPROVER", "Regional director", *P["appr"], "kgn--s2 kgn--appr", "RD", 24),
    ]

    def edge(a, b, label, cls="", bend=0.0, at=0.5):
        (x1, y1), (x2, y2) = P[a], P[b]
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        cx, cy = mx + (y2 - y1) * bend, my - (x2 - x1) * bend
        d = f"M{x1:.0f} {y1:.0f} Q{cx:.0f} {cy:.0f} {x2:.0f} {y2:.0f}"
        t = at  # label position along the curve
        lx = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2
        ly = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2
        return (f'<g class="kge {cls}"><path class="kge-p" d="{d}" pathLength="1"/><path class="kge-pulse" d="{d}" pathLength="1"/>'
                f'<g class="kge-l" transform="translate({lx:.0f} {ly:.0f})"><rect x="{-len(label) * 3.3 - 10:.0f}" y="-11" width="{len(label) * 6.6 + 20:.0f}" height="22" rx="11"/>'
                f'<text text-anchor="middle" y="3.5">{label}</text></g></g>')

    edges = "".join([
        edge("maya", "deal", "owns", "kge--s1", 0.1),
        edge("ana", "acct", "works at", "kge--s1", -0.22),
        edge("acct", "deal", "has deal", "kge--s1", 0.12),
        edge("promise", "deal", "made for", "kge--s1", -0.12, 0.42),
        edge("email", "deal", "mentions", "kge--s1", 0.1),
        edge("call", "deal", "changes timing", "kge--s1", -0.1),
        edge("deal", "rule", "governed by", "kge--s2 kge--path", 0.1, 0.55),
        edge("rule", "appr", "approved by", "kge--s2 kge--path", 0.2),
    ])
    defs = ('<defs><radialGradient id="kgOrb" cx="35%" cy="30%" r="75%"><stop offset="0" class="kgs-hi"/><stop offset="1" class="kgs-lo"/></radialGradient>'
            '<radialGradient id="kgCore" cx="35%" cy="28%" r="80%"><stop offset="0" class="kgs-core-hi"/><stop offset=".55" class="kgs-core-mid"/><stop offset="1" class="kgs-core-lo"/></radialGradient>'
            '<radialGradient id="kgGlow"><stop offset="0" class="kgs-glow"/><stop offset="1" class="kgs-glow0"/></radialGradient></defs>')
    dx, dy = P["deal"]
    core_bg = (f'<g class="kgn-core-bg" transform="translate({dx} {dy})"><circle class="kgn-glow" r="130"/>'
               f'<circle class="kgn-ring" r="64"/><circle class="kgn-ring kgn-ring--2" r="82"/></g>')
    core = (f'<g class="kgn-core" transform="translate({dx} {dy})"><circle class="kgn-ball" r="48"/><ellipse class="kgn-spec kgn-spec--core" cx="-8" cy="-30" rx="24" ry="9"/>'
            f'<text class="kgn-t" y="-6" text-anchor="middle">DEAL</text><text class="kgn-cv" y="13" text-anchor="middle">Renewal</text></g>')
    ask = ('<g class="kgq kgq--ask" transform="translate(178 10)"><rect width="184" height="36" rx="18"/>'
           '<text x="92" y="23" text-anchor="middle">Can I offer 12% off?</text></g>')
    answer = ('<g class="kgq kgq--answer" transform="translate(122 560)"><rect width="296" height="36" rx="18"/>'
              '<text x="148" y="23" text-anchor="middle">Needs director approval · request ready</text></g>')
    wall = ('<g class="kgw"><rect class="kgw-r" x="2" y="2" width="536" height="600" rx="30" pathLength="1"/>'
            '<g class="kgw-tag" transform="translate(172 560)"><rect width="196" height="30" rx="15"/><text x="98" y="20" text-anchor="middle">Your cloud · owned by you</text></g></g>')
    svg = f'<svg viewBox="-6 -6 552 616" aria-hidden="true">{defs}{wall}{core_bg}{edges}{core}{"".join(out_nodes)}{ask}{answer}</svg>'
    lis = "".join(
        f'<li class="kg__item" data-kg-step="{k + 1}"><span class="label">{k + 1:02d}</span><h3>{h}</h3><p>{t}</p></li>'
        for k, (h, t) in enumerate(items))
    alt = ("Illustrative example of the Enterprise Knowledge Graph: a renewal deal connected to its owner Maya Chen, the contact Ana Ruiz, "
           "the account Harbourline, an email, a call and a commitment. Asked whether 12% off is allowed, the graph follows the playbook rule "
           "to the regional director and prepares the request. Everything sits inside your cloud.")
    return f'''<div class="kg"><div><ol class="kg__list" role="list">{lis}</ol>
<div class="kg__link">{link_arrow(*link)}</div></div>
<div class="kg__viz lg" data-kg-viz data-state="3" role="img" aria-label="{alt}">{svg}</div></div>'''


def define(term, body_html):
    return (f'<div class="define lg" data-reveal="scale"><div class="stack"><p class="label eyebrow">Definition</p>'
            f'<h2 class="t-title-1" data-reveal="words">{term}</h2></div><p class="define__body" data-reveal="fade">{body_html}</p></div>')


def statement(h2, text, steps=None, side=""):
    s = ""
    if steps:
        lis = "".join(f'<li class="lg-thick" data-pop><span class="tick" aria-hidden="true">{k + 1:02d}</span><span>{t}</span></li>' for k, (t, ic) in enumerate(steps))
        s = f'<ol class="steps-mini" role="list" aria-hidden="true">{lis}</ol>'
    return (f'<div class="statement lg" data-reveal="scale"><span class="pool" style="width:60%;height:90%;right:-10%;top:5%" aria-hidden="true"></span>'
            f'<div><h2 class="t-title-1" data-reveal="words">{h2}</h2><p class="t-body-lg" data-reveal="fade">{text}</p></div><div>{s}{side}</div></div>')


LAYER_CONTENT = [
    ("Only you", ["Harbourline renewal", "Email from Ana", "Options by Monday"]),
    ("Your team", ["Discounts over 10% need a director", "Multi-year renewals up to 8%"]),
    ("Everyone", ["No sends without approval", "Runs in your cloud"]),
]


def layers(items):
    """Nested boxes seen head-on: company guardrails hold the team playbook, which holds each seller's own work."""
    def box(k, inner=""):
        scope, chips = LAYER_CONTENT[k]
        cs = "".join(f'<span>{c}</span>' for c in chips)
        glass = " lg" if k == 2 else ""
        return (f'<div class="nest__box nest__box--{k}{glass}" data-pane="{k}"><div class="nest__head"><span class="nest__n">{k + 1:02d}</span>'
                f'<b>{items[k][0]}</b><span class="nest__scope">{scope}</span></div><div class="nest__chips">{cs}</div>{inner}</div>')
    viz = box(2, box(1, box(0)))
    foot = '<p class="nest__foot"><i></i>Every suggestion Scout makes respects all three</p>'
    lis = "".join(f'<li class="lg" data-reveal="card" data-layer="{k}" tabindex="-1"><span class="layer__n" aria-hidden="true">{k + 1:02d}</span><div><h3>{h}</h3><p>{t}</p></div></li>'
                  for k, (h, t) in enumerate(items))
    return f'<div class="layers"><div class="nest" aria-hidden="true" data-stackviz>{viz}{foot}</div><ol class="layer-list" role="list">{lis}</ol></div>'


def faq(items):
    out = "".join(f'<details class="lg" data-reveal="card"><summary><h3>{q}</h3>{icon("plus")}</summary><div class="faq__a"><p>{a}</p></div></details>' for q, a in items)
    return f'<div class="faq">{out}</div>'


CTA_STEPS = [("We reply", "Within one business day."), ("A working session", "See Scout on a sales day like yours."),
             ("A pilot", "One team, a baseline and agreed measures.")]


def cta(h2, ctas):
    steps = "".join(f'<li class="lg-thick" data-pop><span class="cta__n" aria-hidden="true">{k + 1:02d}</span><div><b>{t}</b><span>{d}</span></div></li>'
                    for k, (t, d) in enumerate(CTA_STEPS))
    return f'''<section class="cta" data-cta><div class="container"><div class="cta__slab lg">
<span class="pool" aria-hidden="true"></span>
<div class="cta__copy"><div class="cta__mascot" aria-hidden="true" data-cta-mascot>{mascot_svg("cta")}</div><p class="label eyebrow">Next step</p><h2 class="t-title-1" data-reveal="words">{h2}</h2>{actions(ctas, lg=True)}</div>
<div class="cta__side"><p class="label">What happens next</p><ol class="cta__steps" role="list">{steps}</ol></div>
</div></div></section>'''


def figure(mock_html, label, cls="", attrs=""):
    return f'<figure class="shot {cls}"{attrs}><div role="img" aria-label="{label}">{mock_html}</div></figure>'


def cloud_viz():
    """Your cloud boundary: data stays at source, Scout and the model service run inside, a person approves."""
    n = iter(range(1, 4))
    def node(t, sub, ic, mod=""):
        return f'<div class="cv-node lg-thick{mod}" data-pop><span class="cv-n">{next(n):02d}</span><div><b>{t}</b><span>{sub}</span></div></div>'
    arrow = f'<span class="cv-arrow" aria-hidden="true">{icon("arrow")}</span>'
    return f'''<div class="cloudviz" role="img" aria-label="Illustration: your systems, Scout and the model service all sit inside your cloud, and your user reviews and approves">
<div class="cv-wall"><span class="cv-tag">Your cloud · AWS, Google Cloud or Azure</span>
{node("Your systems", "CRM, email, calls, content", "database")}{arrow}
{node("Scout", "Gathers context with the user's permissions", "graph", " cv-node--scout")}{arrow}
{node("Model service", "Bedrock, Vertex AI or Foundry", "cpu")}</div>
<div class="cv-user lg-thick" data-pop><span class="tick">{icon("check")}</span>Your user reviews and approves</div></div>'''
