"""Product UI illustrations modelled on the Scout app (Daily Brief, Meeting Prep, Inbox Assistant and others).
All names and companies are fictional, matching the demo page. Every illustration tells one story (keep it consistent):
Tuesday morning. Maya Chen (seller) owns the Meridian Logistics renewal (Proposal, 2 years, close moved Mar 31 -> Apr 30).
On last week's call Ana Ruiz (VP Operations) said the budget review moved to April; Maya promised renewal options by today (Tuesday).
Yesterday afternoon Ana emailed asking for them, so the Daily Brief puts that reply first. Tom Becker (Procurement) attends
today's 10:00 check-in. Ana asked for 12%; the playbook says over 10% needs the regional director, then finance.
Meridian has 2 open P1 cases in service management. Other accounts: Northwind Freight (pilot, wants a second site), Altamira Foods
(quiet 14 days), Cobalt Health (new, Priya Shah via Lena Kraus). Maya's manager is Sam Patel."""
from components import micon, logo

R = 15.9  # progress ring radius


def chrome(title="Scout"):
    return f'<div class="m-chrome"><i></i><i></i><i></i><b>{title}</b></div>'


def sidebar(active):
    def nav(name, ic):
        on = " is-on" if name == active else ""
        return f'<div class="m-nav{on}">{micon(ic)}{name}</div>'

    hist = "".join(f'<div class="m-hist">{h}</div>' for h in [
        "Prep my Meridian call", "Draft renewal options", "Which deals went quiet?", "Summarise Northwind pilot", "Book the pricing follow-up"])
    return f'''<aside class="m-side"><div class="m-brand">{logo(20)}Scout Enterprise</div>
<div class="m-nav">{micon("plus")}New chat</div>
<div class="m-lab">Scout Studio</div>{nav("Daily Brief", "sun")}{nav("Meeting Prep", "calendar")}{nav("Inbox Assistant", "inbox")}
<div class="m-lab">Admin</div>{nav("Scorecard", "trend")}{nav("Review", "list-check")}{nav("Compliance", "shield")}
<div class="m-lab">Chats and tasks</div>{hist}
<div class="m-user"><span class="m-av m-av--3">MC</span>Maya Chen</div></aside>'''


def head(title, sub, ic, tools=""):
    t = tools or f'<span class="m-iconbtn">{micon("sliders")}</span><span class="m-iconbtn">{micon("bell")}<span class="m-badge">3</span></span>'
    return f'''<div class="m-head"><span class="m-head__ico">{micon(ic)}</span><div><div class="h4">{title}</div><p>{sub}</p></div>
<div class="m-head__tools">{t}</div></div>'''


def ring(done, total):
    c = 2 * 3.14159 * R
    off = c * (1 - done / total)
    return f'''<div class="m-ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="{R}" fill="none" stroke="var(--surface-sunken)" stroke-width="3"/>
<circle cx="18" cy="18" r="{R}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-dasharray="{c:.1f}" stroke-dashoffset="{off:.1f}" data-ring/></svg><b>{done}/{total}</b></div>'''


# ---------------------------------------------------------------- Daily Brief
def daily_brief_main():
    return f'''<div class="m-main">{head("Daily Brief", "Tuesday morning", "sun")}
<div class="m-card m-sum" data-mock-part><div class="m-sum__top">{ring(1, 4)}
<div><div class="m-sum__lab">GOOD MORNING</div><div class="h5">2 things need you today</div><p>Last caught up yesterday at 6:10 PM. 5 new since then.</p></div>
<div class="m-sum__btns"><span class="m-btn m-btn--dark" data-a="btn" data-done="Started">Start with the top one</span><span class="m-btn m-btn--out">Mark caught up</span></div></div>
<div class="m-tiles"><div class="m-tile m-tile--a" data-a="tile"><b data-n="2">2</b><span>Need action</span></div><div class="m-tile m-tile--b" data-a="tile"><b data-n="5">5</b><span>New since last time</span></div>
<div class="m-tile m-tile--c" data-a="tile"><b data-n="1">1</b><span>Carried over</span></div><div class="m-tile m-tile--d" data-a="tile"><b>0</b><span>Parked</span></div></div></div>
<div class="m-warn" data-mock-part>{micon("alert")}Service management: <span>last synced 2 hours ago.</span><span class="m-retry">Retry</span></div>
<div class="m-cols" data-mock-part><div class="m-filters">
<div class="m-filter is-on">Needs your action <i>2</i></div><div class="m-filter">Things worth knowing <i>4</i></div>
<div class="m-filter m-filter--crit">Risk and movement <i>3</i></div><div class="m-filter">Resolved <i>6</i></div><div class="m-filter">Quiet themes <i>2</i></div>
<div class="m-filter">{micon("flag")} Parking lot <i>0</i></div><div class="m-filter">{micon("calendar")} Tomorrow <i>1</i></div>
<div class="m-card m-agenda" data-mock-part><small>TODAY</small>
<div class="m-agenda__row is-next"><span>10:00</span><b>Meridian renewal check-in</b></div>
<div class="m-agenda__row"><span>1:00</span><b>Northwind Freight pilot review</b></div>
<div class="m-agenda__row"><span>4:30</span><b>Forecast call</b></div></div></div>
<div class="m-list"><div class="m-list__lab"><span>Needs your action</span><span>2</span></div>
<div class="m-card m-item" data-mock-row><div class="m-item__pills"><span class="m-check" data-a="check"></span><span class="m-pill m-pill--info">New</span><span class="m-pill m-pill--violet">Customer waiting</span><span class="m-pill m-pill--warn">{micon("clock")}Reply due today</span></div>
<div class="h6">Reply to Meridian Logistics about renewal pricing</div>
<p>Ana Ruiz asked yesterday at 4:18 PM · Renewal in 45 days</p><p><b>Why here:</b> a customer has waited a day for an answer</p>
<div class="m-item__pills"><span class="m-pill">CRM</span><span class="m-pill">Email</span><span class="m-more">Tell me more</span></div>
<div class="m-item__acts">{micon("thumb")}{micon("chat")}{micon("flag")}</div></div>
<div class="m-card m-item" data-mock-row><div class="m-item__pills"><span class="m-check"></span><span class="m-pill m-pill--warn">No prep yet</span><span class="m-pill">{micon("clock")}Meeting at 10:00</span></div>
<div class="h6">Get ready for your 10:00 with Meridian</div><p>Ana Ruiz and Tom Becker attending · 1 open renewal · 2 open P1 cases</p>
<div class="m-item__acts">{micon("thumb")}{micon("chat")}{micon("flag")}</div></div>
<div class="m-list__lab"><span>Things worth knowing</span><span>4</span></div>
<div class="m-card m-item m-item--sm" data-mock-row><div class="m-item__pills"><span class="m-pill m-pill--info">New</span><span class="m-pill">Calls</span></div>
<div class="h6">Northwind Freight asked for a second pilot site</div><p>Mentioned twice on yesterday’s call · Pilot review at 1:00</p></div>
<div class="m-card m-item m-item--sm" data-mock-row><div class="m-item__pills"><span class="m-pill">CRM</span></div>
<div class="h6">Cobalt Health added Priya Shah as a stakeholder</div><p>Operations lead · Intro from Lena Kraus</p></div>
<div class="m-list__lab"><span>Risk and movement</span><span>3</span></div>
<div class="m-card m-item m-item--sm" data-mock-row><div class="m-item__pills"><span class="m-pill m-pill--crit">{micon("alert")}At risk</span><span class="m-pill">Email</span></div>
<div class="h6">Altamira Foods has not replied in 14 days</div><p>Quarterly review Wednesday · Draft follow-up ready</p></div>
</div></div></div>'''


def daily_brief(sidebar_on=True):
    side = sidebar("Daily Brief") if sidebar_on else ""
    grid = "" if sidebar_on else ' style="grid-template-columns:1fr"'
    return f'<div class="m" data-anim="brief">{chrome("Scout · Daily Brief")}<div class="m-app"{grid}>{side}{daily_brief_main()}</div></div>'


# ---------------------------------------------------------------- Meeting Prep
def meeting_prep(sidebar_on=True):
    tools = '<span class="m-btn m-btn--out">' + micon("refresh") + 'Refresh calendar</span><span class="m-btn m-btn--dark">Assistant</span>'
    weeks = '''<div class="m-weeks"><div class="m-week is-on"><b>Current week</b><span>12 meetings</span></div>
<div class="m-week"><b>Next week</b><span>9 meetings</span></div><div class="m-week"><b>In 2 weeks</b><span>4 meetings</span></div>
<div class="m-card m-prepstat" data-mock-part><small>PREP STATUS</small><b>3 of 5 ready</b><span class="m-bar"><i style="width:60%" data-a="bar"></i></span><p>2 need your input</p></div>
<div class="m-card m-prepstat" data-mock-part><small>THIS WEEK</small><b>2 renewals</b><p>1 discovery · 1 quarterly review</p></div></div>'''
    meets = f'''<div class="m-meets"><div class="m-search">{micon("search")}Search meetings</div>
<div class="m-day is-today"><span>TODAY</span><span>2 meetings</span></div>
<div class="m-meet is-on" data-mock-row><small>10:00 – 10:30 AM</small><b>Meridian renewal check-in</b><small>Video call · 3 attendees</small></div>
<div class="m-meet" data-mock-row><small>1:00 – 1:45 PM</small><b>Northwind Freight pilot review</b><small>Video call</small></div>
<div class="m-day"><span>WEDNESDAY</span><span>2 meetings</span></div>
<div class="m-meet" data-mock-row><small>9:30 – 10:00 AM</small><b>Cobalt Health discovery</b><small>Phone</small></div>
<div class="m-meet" data-mock-row><small>3:00 – 4:00 PM</small><b>Altamira Foods quarterly review</b><small>On site</small></div>
<div class="m-day"><span>THURSDAY</span><span>1 meeting</span></div>
<div class="m-meet"><small>11:00 – 11:30 AM</small><b>Internal deal review</b><small>Video call</small></div>
<div class="m-meet"><small>2:00 – 2:30 PM</small><b>Meridian pricing follow-up</b><small>Video call · Draft agenda</small></div>
<div class="m-day"><span>FRIDAY</span><span>2 meetings</span></div>
<div class="m-meet"><small>9:00 – 9:45 AM</small><b>Northwind Freight site visit</b><small>On site</small></div>
<div class="m-meet"><small>3:30 – 4:00 PM</small><b>Pipeline review with Sam</b><small>Video call</small></div></div>'''
    detail = f'''<div class="m-detail"><div class="m-card m-coach" data-mock-part><div><small>COACH BRIEF · AI</small><div class="h5">Meridian renewal check-in</div><p>Tue, 10:00 – 10:30 AM · Video call</p></div><span class="m-btn m-btn--out">Download PDF</span></div>
<div class="m-card m-ask" data-mock-part><div><small>PERSONAL ASSISTANT</small>Ask about this meeting</div><span class="m-btn m-btn--dark">Chat</span></div>
<div class="m-card" data-mock-part style="display:grid;gap:.7em">
<div class="m-tldr"><small>TL;DR</small>The renewal is due in 45 days. Ana asked about pricing yesterday and is waiting for a reply.</div>
<div class="m-seg" data-a="seg"><i class="m-seg__ind" aria-hidden="true"></i><span class="is-on">{micon("eye")}Overview 4</span><span>{micon("trend")}What’s happening 3</span><span>{micon("chat")}Ask these 4</span></div>
<div class="m-sec"><small>WHAT THIS MEETING IS FOR</small><ul><li>Confirm renewal scope and timing</li><li>Answer the open pricing question</li></ul></div>
<div class="m-sec m-watch"><small>WATCH OUTS</small><p>Two support cases are open in service management. Expect questions about response times.</p></div>
<div class="m-sec"><small>WHO’S ATTENDING</small><div class="m-people"><span class="m-person"><span class="m-av">AR</span>Ana Ruiz · VP Operations</span><span class="m-person"><span class="m-av m-av--2">TB</span>Tom Becker · Procurement</span><span class="m-person"><span class="m-av m-av--3">MC</span>Maya Chen · You</span></div></div>
</div>
<div class="m-duo" data-mock-part><div class="m-card m-sec"><small>OPEN DEAL</small><div class="m-deal"><b>Meridian renewal</b><span class="m-pill m-pill--violet">Proposal</span></div>
<div class="m-kv"><span>Close date</span><b>Apr 30</b></div><div class="m-kv"><span>Term</span><b>2 years</b></div><div class="m-kv"><span>Discount asked</span><b>12%</b></div></div>
<div class="m-card m-sec"><small>RECENT ACTIVITY</small><ul class="m-tl">
<li><b>Yesterday</b>Ana emailed about renewal pricing</li><li><b>Last week</b>Call: budget moves to April</li><li><b>2 weeks ago</b>2 P1 cases opened</li></ul></div></div>
<div class="m-card m-sec" data-mock-part><small>SUGGESTED CONTENT</small><div class="m-item__pills"><span class="m-pill">{micon("file")}Renewal deck</span><span class="m-pill">{micon("file")}Pricing one-pager</span><span class="m-pill">{micon("file")}SLA report, Q1</span></div></div>
</div>'''
    side = sidebar("Meeting Prep") if sidebar_on else ""
    grid = "" if sidebar_on else ' style="grid-template-columns:1fr"'
    return f'''<div class="m" data-anim="prep">{chrome("Scout · Meeting Prep")}<div class="m-app"{grid}>{side}<div class="m-main">
{head("Meeting Prep", "Personal assistant · CRM · calendar", "calendar", tools)}
<div class="m-mp">{weeks}{meets}{detail}</div></div></div></div>'''


# ---------------------------------------------------------------- Inbox Assistant (modelled on the Scout platform)
def inbox(sidebar_on=True):
    def row(av, avc, who, time, subj, prev, on=False, unread=False):
        c = (" is-on" if on else "") + (" is-unread" if unread else "")
        return (f'<div class="m-row{c}" data-mock-row><span class="m-av {avc}">{av}</span><div class="m-row__body">'
                f'<b><span>{who}</span><small>{time}</small></b><strong>{subj}</strong><em>{prev}</em></div></div>')

    mail = f'''<div class="m-mail"><div class="m-mail__head">{micon("mail")}Inbox <span class="m-badge">3</span><span class="m-mail__tools">{micon("refresh")}{micon("x")}</span></div>
<div class="m-search">{micon("search")}Search mail</div><div class="m-chips"><span class="is-on">Unread</span><span class="m-chips__sel">Last 7 days {micon("chevron")}</span></div>
<div class="m-day is-today"><span>TODAY</span></div>
{row("TB", "m-av--2", "Tom Becker", "7:15 AM", "Updated procurement checklist", "Attached is the checklist we use for renewals.", unread=True)}
{row("SP", "m-av--4", "Sam Patel", "6:50 AM", "Forecast call at 4:30", "Please confirm the Meridian close date before the call.", unread=True)}
<div class="m-day"><span>YESTERDAY</span></div>
{row("AR", "", "Ana Ruiz", "4:18 PM", "Renewal pricing for next year", "Hi Maya, before tomorrow’s call could you share the renewal options?", True)}
{row("NF", "m-av--4", "Northwind Freight", "2:02 PM", "Pilot feedback and a second site", "Thanks for the session. The team would like to add our Leeds site.", unread=True)}
{row("LK", "m-av--3", "Lena Kraus", "11:20 AM", "Intro: Cobalt Health ops team", "Connecting you with Priya Shah, who runs operations.")}
<div class="m-day"><span>LAST WEEK</span></div>
{row("SM", "m-av--4", "Service management", "Fri", "Meridian: 2 P1 cases still open", "Response time on both cases is past target.")}</div>'''
    asst = f'''<div class="m-asst"><div class="m-asst__head"><div><b>Inbox Assistant</b><small>About: Renewal pricing for next year</small></div>
<div class="m-asst__tools"><span class="m-btn m-btn--out">New conversation</span><span class="m-iconbtn">{micon("bell")}<span class="m-badge">3</span></span></div></div>
<div class="m-ubub" data-a="q">Open “Renewal pricing for next year” from Ana Ruiz</div><div class="m-typing" data-a="typing"><i></i><i></i><i></i></div>
<div class="m-sbub" data-a="ans"><div class="m-sbub__who">{logo(14)}Scout Enterprise</div><div class="m-card m-email">
<div class="h5">Renewal pricing for next year</div>
<div class="m-email__from"><span class="m-av">AR</span><div><b>Ana Ruiz <small>&lt;ana.ruiz@meridian.example&gt;</small></b><small>To: maya.chen@scout.example</small></div></div>
<div class="m-email__body"><p>Hi Maya,</p><p>Before tomorrow’s call, could you share the renewal options you mentioned? Our budget review moved to April, so a two-year option would help.</p><p>Thanks, Ana</p></div>
<span class="m-file">{micon("file")}Renewal_scope.pdf <small>184 KB</small></span>
<div class="m-email__acts"><span class="m-btn m-btn--out" data-a="reply">Draft reply</span><span class="m-btn m-btn--out">Draft reply all</span><span class="m-btn m-btn--out">Forward</span><span class="m-btn m-btn--out">Mark as read</span></div></div></div>
<div class="m-sbub" data-a="draft"><div class="m-card m-draftcard"><div class="m-draftcard__why"><span class="m-pill m-pill--violet">Playbook: over 10% needs director approval</span><span class="m-pill">Options you promised are due today</span></div>
<div class="m-draft"><small>DRAFT REPLY</small><span data-a="type">Hi Ana, sorry for the wait. Ahead of today’s call, here are two options: one year, or two years at 8% off…</span>
<div class="m-draft__acts"><span class="m-btn m-btn--violet" data-a="btn" data-done="Sent">Review and send</span><span class="m-btn m-btn--out">Edit</span></div></div></div></div>
<div class="m-sbub" data-a="ctx"><div class="m-card m-sec"><small>DEAL CONTEXT</small><div class="m-deal"><b>Meridian renewal</b><span class="m-pill m-pill--violet">Proposal</span></div>
<div class="m-kv"><span>Close date</span><b>Apr 30</b></div><div class="m-kv"><span>Last call</span><b>Last week · budget moves to April</b></div><div class="m-kv"><span>Open cases</span><b>2 P1 cases</b></div></div></div>
<div class="m-composer">Ask about “Renewal pricing for next year”…<span class="m-send">{micon("up")}</span></div></div>'''
    side = sidebar("Inbox Assistant") if sidebar_on else ""
    grid = "" if sidebar_on else ' style="grid-template-columns:1fr"'
    return f'<div class="m" data-anim="inbox">{chrome("Scout · Inbox Assistant")}<div class="m-app"{grid}>{side}<div class="m-main"><div class="m-ib">{mail}{asst}</div></div></div></div>'


# ---------------------------------------------------------------- small feature cards
def _card(inner, anim, dark=False):
    d = " m--dark" if dark else ""
    return f'<div class="m m--card{d}" data-anim="{anim}">{inner}</div>'


def scheduling():
    rows = ""
    grid = [("9:00", ["", "is-busy", "is-busy"]), ("10:00", ["is-busy", "", "is-clash"]), ("11:00", ["", "", "is-busy"]), ("2:00", ["", "is-busy", "is-pick"])]
    for t, cells in grid:
        rows += f"<span>{t}</span>"
        for c in cells:
            txt = "Thu 2:00" if c == "is-pick" else ("Conflict" if c == "is-clash" else ("Busy" if c == "is-busy" else ""))
            a = ' data-a="pick"' if c == "is-pick" else (' data-a="clash"' if c == "is-clash" else ' data-a="slot"')
            rows += f'<div class="m-slot {c}"{a}>{txt}</div>'
    return _card(f'''<div class="m-card" style="display:grid;gap:.8em"><div class="m-mini-h">Pricing follow-up · Meridian<small>Tue – Thu</small></div>
<div class="m-slots"><span></span><span>Tue</span><span>Wed</span><span>Thu</span>{rows}</div>
<div style="display:flex;gap:.5em"><span class="m-btn m-btn--violet" data-a="btn" data-done="Invite sent">Send invite</span><span class="m-btn m-btn--out">Other times</span></div></div>''', "schedule")


def chat():
    return _card(f'''<div class="m-q"><div class="m-ubub" data-a="q">Which of my deals have gone quiet?</div>
<div class="m-typing" data-a="typing"><i></i><i></i><i></i></div>
<div class="m-ans" data-a="ans"><span data-a="type"><b>2 deals</b> have had no reply in two weeks: Altamira Foods and Kite Retail. Want follow-up drafts?</span></div>
<div class="m-composer">Ask about accounts, deals, email…<span class="m-send">{micon("up")}</span></div></div>''', "chat")


def post_meeting():
    t = micon("check")
    return _card(f'''<div class="m-card" style="display:grid;gap:.7em"><div class="m-mini-h">Recap · Meridian check-in<small>Ready to approve</small></div>
<div class="m-todo"><div data-a="row"><span class="m-tick" data-a="tick">{t}</span>Send the two renewal options to Ana<small>Maya · Today</small></div>
<div data-a="row"><span class="m-tick" data-a="tick">{t}</span>Share the Q1 SLA report with Tom<small>Maya · Wed</small></div>
</div><div class="m-booked" data-a="row">{micon("calendar")}Follow-up booked<small>Thu 2:00 · pricing call</small></div>
<div style="display:flex;gap:.5em"><span class="m-btn m-btn--violet" data-a="btn" data-done="Sent">Approve and send</span><span class="m-btn m-btn--out">Edit</span></div></div>''', "recap")


def opportunity():
    return _card(f'''<div class="m-card" style="display:grid;gap:.8em"><div class="m-mini-h">Suggested update<small>Meridian renewal</small></div>
<div class="m-field" data-a="row"><span>Close date</span><s data-a="old">Mar 31</s><b data-a="new">Apr 30</b></div>
<div class="m-field" data-a="row"><span>Next step</span><s data-a="old">Send quote</s><b data-a="new">Pricing call</b></div>
<p class="m-evid" data-a="quote"><span data-a="type">“Our budget review moved to April.” Ana Ruiz, call last week</span></p>
<div style="display:flex;gap:.5em"><span class="m-btn m-btn--violet" data-a="btn" data-done="Approved">Approve</span><span class="m-btn m-btn--out">Dismiss</span></div></div>''', "opp")


def approvals():
    return _card(f'''<div class="m-card" style="display:grid;gap:.7em"><div class="m-mini-h">Discount 12% · Meridian renewal<small>Over the 10% limit</small></div>
<div class="m-chain"><div class="m-chain__step" data-a="row"><span class="m-av m-av--3">MC</span>Maya Chen · Requested<span class="m-pill m-pill--ok">Sent</span></div>
<div class="m-chain__step" data-a="row"><span class="m-av m-av--2">RD</span>Regional director<span class="m-pill m-pill--warn" data-a="wait">Waiting</span></div>
<div class="m-chain__step" data-a="row"><span class="m-av m-av--4">FN</span>Finance<span class="m-pill" data-a="next">Next</span></div></div></div>''', "approve")


def service():
    vals = [62, 70, 66, 78, 74, 30, 80, 84, 77, 36, 86, 90]
    bars = "".join(f'<span class="{"is-miss" if v < 40 else ""}" style="height:{v}%" data-grow></span>' for v in vals)
    return _card(f'''<div class="m-card" style="display:grid;gap:.7em"><div class="m-mini-h">Service quality · Meridian<small>From service management · 90 days</small></div>
<div class="m-bars">{bars}</div><div class="m-legend"><span>SLA met on 10 of 12 weeks</span><span>2 escalations</span></div>
<div style="display:flex;gap:.4em;flex-wrap:wrap"><span class="m-pill m-pill--crit" data-a="pill">{micon("alert")}2 open P1 cases</span><span class="m-pill m-pill--ok" data-a="pill">{micon("check")}Response time on target</span></div></div>''', "service")


# ---------------------------------------------------------------- solution hero illustrations
def cloud():
    """AI and IT leaders, Security: everything runs inside your cloud. Sources flow in with the user's
    permissions, Scout talks to your model service, a person approves, and every step is logged."""
    srcs = [("CRM", "Accounts, deals"), ("Email", "Inbox, calendar"), ("Calls", "Call notes"), ("Content", "Playbooks")]
    chips = "".join(f'<div class="cv-src" data-a="src"><b>{a}</b><small>{b}</small></div>' for a, b in srcs)
    # Four sources converge on the centre of the Scout node (about 24% across); viewBox matches the band's 4-column grid
    xs = [12.5, 37.5, 62.5, 87.5]
    paths = "".join(f'<path class="cv-line"d="M{x} 0 C{x} 22 24 18 24 40" data-a="line"/>' for x in xs)
    pulses = "".join(f'<path class="cv-pulse"d="M{x} 0 C{x} 22 24 18 24 40" data-a="pulse"/>' for x in xs)
    log = [("9:12", "Read CRM · Meridian renewal", "Maya Chen’s access"),
           ("9:12", "Model call · Claude", "Your model service"),
           ("9:14", "Close date update approved", "Maya Chen")]
    rows = "".join(f'<div class="cv-log__row" data-a="log"><span>{t}</span><b>{a}</b><small>{b}</small></div>' for t, a, b in log)
    return _card(f'''<div class="cv-wall" data-a="wall"><div class="cv-tag">{micon("lock")}Your cloud<small>AWS, Google Cloud or Azure</small></div>
<div class="cv-srcs">{chips}</div>
<svg class="cv-band" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">{paths}{pulses}</svg>
<div class="cv-core"><div class="cv-scout" data-a="scout"><span class="cv-scout__mark">{logo(18)}</span><div><b>Scout agents</b><small>Read with the user’s permissions</small></div></div>
<svg class="cv-link" viewBox="0 0 40 20" preserveAspectRatio="none" aria-hidden="true"><path class="cv-line"d="M0 7 H40" data-a="line"/><path class="cv-line"d="M40 13 H0" data-a="line"/>
<path class="cv-pulse"d="M0 7 H40" data-a="pulse2"/><path class="cv-pulse"d="M40 13 H0" data-a="pulse2"/></svg>
<div class="cv-model m-card" data-a="model"><b>Model service</b><small>Claude via Bedrock, Vertex AI or Foundry</small></div></div>
<div class="cv-approve m-card" data-a="approve"><span class="m-av m-av--3">MC</span><div><b>Update close date to Apr 30</b><small>Evidence: Ana Ruiz, call last week</small></div>
<span class="m-btn m-btn--violet" data-a="btn" data-done="Approved">Approve</span></div>
<div class="cv-log m-card" data-a="logbox"><div class="cv-log__h">AUDIT LOG</div>{rows}</div></div>''', "cloud")


def pipeline():
    """Revenue leaders: the team's deals that need attention, sellers acting on them, CRM kept current."""
    deals = [("Meridian Logistics", "Renewal · Maya Chen", "warn", "Customer waiting", "ok", "Reply sent"),
             ("Altamira Foods", "Quarterly review · Maya Chen", "crit", "Quiet 14 days", "ok", "Follow-up sent"),
             ("Northwind Freight", "Pilot expansion · Jonas Weber", "info", "Second site asked", "ok", "Scope updated"),
             ("Orion Dental", "New business · Aisha Khan", "ok", "On track", "", "")]
    rows = ""
    for name, sub, k0, s0, k1, s1 in deals:
        flip = f' data-a="flip" data-to="{s1}" data-to-k="{k1}" data-from="{s0}" data-from-k="{k0}"' if s1 else ""
        rows += (f'<div class="pl-row" data-mock-row><div><b>{name}</b><small>{sub}</small></div>'
                 f'<span class="m-pill m-pill--{k0}"{flip}>{s0}</span></div>')
    seg = lambda cls, w, lbl: f'<span class="pl-seg {cls}" style="width:{w}%" data-a="seg"><i>{lbl}</i></span>'
    return _card(f'''<div class="m-card pl"><div class="m-mini-h">Team pipeline<small>This week · 12 sellers</small></div>
<div class="pl-time"><small>SELLER TIME</small><div class="pl-bar">{seg("pl-seg--cust", 56, "Customers")}{seg("pl-seg--prep", 26, "Prep")}{seg("pl-seg--admin", 18, "Admin")}</div></div>
<div class="pl-list"><small>NEEDS ATTENTION</small>{rows}</div>
<div class="pl-foot"><span><b data-n="18">18</b> CRM updates approved with evidence</span><span><b data-n="3">3</b> quiet deals reopened</span></div></div>''', "pipeline")


def enablement():
    """Revenue enablement: rules the enablement team publishes show up, numbered, inside the seller's Meeting Prep."""
    rules = [("Ask about budget timing on every renewal call", "Discovery"),
             ("Over 10% discount needs the regional director", "Pricing"),
             ("Share the SLA report when P1 cases are open", "Service")]
    left = "".join(f'<div class="en-rule" data-a="rule"><span class="en-n">{k + 1:02d}</span><div><b>{t}</b><small>{g}</small></div></div>'
                   for k, (t, g) in enumerate(rules))
    items = [("ASK THESE", "“When does your April budget review close?”"),
             ("WATCH OUTS", "Ana asked for 12%. Route it to the regional director first."),
             ("SUGGESTED CONTENT", f'<span class="m-pill">{micon("file")}SLA report, Q1</span><span class="m-pill">{micon("file")}Renewal deck</span>')]
    right = "".join(f'<div class="en-item" data-a="item"><div class="en-item__h"><small>{h}</small><span class="en-tag">Playbook {k + 1:02d}</span></div><div class="en-item__b">{b}</div></div>'
                    for k, (h, b) in enumerate(items))
    return _card(f'''<div class="en">
<div class="m-card en-col" data-mock-part><div class="m-mini-h">Renewal playbook<small>Enablement · v3</small></div>{left}</div>
<div class="m-card en-col" data-mock-part><div class="m-mini-h">Meridian check-in<small>Meeting Prep · 10:00</small></div>{right}</div></div>
<div class="en-foot" data-a="foot"><span><b data-n="40">40</b> sellers see v3 in Meeting Prep and Inbox</span><span class="m-pill m-pill--ok" data-a="pub">{micon("check")}Published Monday</span></div>''', "enable")


# ---------------------------------------------------------------- home knowledge graph cards
def kg_connects():
    nodes = [("People", 60, 52), ("Account", 250, 46), ("Email", 40, 160), ("Call", 266, 162), ("Promise", 152, 196)]
    edges = "".join(f'<path class="kg-edge" d="M155 110 L{x} {y}" data-draw/>' for _, x, y in nodes)
    edges += '<path class="kg-edge" d="M60 52 L250 46" data-draw/><path class="kg-edge" d="M40 160 L152 196" data-draw/>'
    circles = "".join(f'<g data-pop><circle class="kg-node" cx="{x}" cy="{y}" r="9"/><text class="kg-text" x="{x}" y="{y + 26 if y < 150 else y - 16}" text-anchor="middle">{n}</text></g>' for n, x, y in nodes)
    return f'''<div class="m m--card" style="padding:0"><span class="m-illus">Illustrative</span><div class="kg-viz"><svg viewBox="0 0 310 230">{edges}{circles}
<circle class="kg-node kg-node--core" cx="155" cy="110" r="16"/><text class="kg-text" x="155" y="146" text-anchor="middle" style="fill:var(--ink)">Deal</text></svg>
<span class="kg-pop" data-pop style="top:22%"><i></i>Open commitment found</span></div></div>'''


def kg_rules():
    vals = [34, 48, 41, 56, 88, 52]
    bars = "".join(f'<span class="{"is-over" if v > 60 else ""}" style="height:{v}%" data-grow></span>' for v in vals)
    return f'''<div class="m m--card m--dark"><span class="m-illus">Illustrative</span><div class="rule-viz"><div class="m-bars">{bars}<div class="rule-line"><span>Approval limit 10%</span></div></div>
<span class="rule-tag" data-pop>{micon("shield")}12% needs director approval</span></div></div>'''


def kg_yours():
    rows = [("Playbook", "Your enterprise"), ("Pricing rules", "Your enterprise"), ("Account knowledge", "Your enterprise")]
    r = "".join(f'<div class="own-row" data-mock-row><b>{a}</b><small>{b}</small></div>' for a, b in rows)
    return f'''<div class="m m--card"><span class="m-illus">Illustrative</span><div class="own-viz">{r}<span class="own-lock" data-pop>{micon("lock")}Runs in your cloud</span></div></div>'''
