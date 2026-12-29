"""Page content. Wording, heading order and URLs follow "Scout website copy.md" (do not edit without the content owner)."""
import config
from components import (quotes, hero, section, section_head, cards, table, flow, metrics, statement, layers, faq, cta,
                        figure, mascot_stage, graph_stage, link_arrow, icon, actions, logo, assemble, kg_story)
import mocks

BOOK = ("Book a demo", "/book-a-demo/")
DAY = ("See a day with Scout", "/demo/")

CASE_CAPTION = "Early results from one deployment at a global financial technology company, as reported in client interviews."
CASE_STATS = [("80%", "daily active usage across 2,000 sales reps"), ("About 3 hours", "less admin work a week"),
              ("30%", "improvement in customer responsiveness and timeliness")]

LAYERS = [("Your work", "Private: your deals, emails, meetings and commitments."),
          ("Your team's playbook", "Leaders set rules and thresholds."),
          ("Company guardrails", "Admins set the limits everyone works within.")]

ALT_BRIEF = ("Illustration of the Scout Daily Brief. A summary shows 2 things that need the seller today, "
             "with tiles for need action, new since last time, carried over and parked. The top item asks the seller "
             "to reply to Meridian Logistics about renewal pricing. Below it are things worth knowing, such as Northwind Freight asking "
             "for a second pilot site, a risk that Altamira Foods has not replied in 14 days, and today's three meetings.")
ALT_PREP = ("Illustration of Scout Meeting Prep for a Meridian renewal check-in: a coach brief with a short summary, "
            "the meeting goals, a watch-out about two open ServiceNow cases, the three attendees, the open deal (proposal stage, closing April 30, "
            "12% discount asked), recent activity and suggested content. A meeting list for the week and a prep status of 3 of 5 ready sit alongside.")
ALT_CLOUD = ("Illustration with example data: inside your cloud on AWS, Google Cloud or Azure, Scout agents read CRM, email, calls and content "
             "with the user's permissions and call Claude through your model service. Maya Chen approves a close date update, "
             "and each step is written to an audit log.")
ALT_PIPELINE = ("Illustration with example data: a team pipeline for 12 sellers. A bar shows most seller time going to customers, then prep, then admin. "
                "Deals that need attention are handled one by one: a waiting customer gets a reply, a quiet deal gets a follow-up and a pilot request updates the scope. "
                "Below, 18 CRM updates approved with evidence and 3 quiet deals reopened.")
ALT_ENABLE = ("Illustration with example data: the enablement team's renewal playbook, version 3, has three numbered rules: ask about budget timing, "
              "discounts over 10% need the regional director, and share the SLA report when P1 cases are open. Each rule appears, with its number, "
              "in Maya Chen's Meeting Prep for the Meridian check-in as a question to ask, a watch-out and suggested content. "
              "Below, 40 sellers see version 3 in Meeting Prep and Inbox.")
ALT_INBOX = ("Illustration of the Scout Inbox Assistant with example data. On the left, an inbox grouped by day. On the right, the seller opens "
             "Ana Ruiz's email from Meridian Logistics about renewal pricing. Scout shows the email, drafts a reply that stays within the playbook discount limit and keeps an earlier promise, "
             "and lists the deal context: close date, last call and open service cases. The draft waits for the seller to review and send.")


def bullets(items):
    return '<ul class="cell-list">' + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


def booking(where):
    """Google's booking page loads only when the visitor asks for it (no third-party cookies before that)."""
    mail = f'<a href="mailto:{config.CONTACT_EMAIL}">{config.CONTACT_EMAIL}</a>'
    if not config.BOOKING_URL:
        return f"<p>We will agree a time by email. You can also write to {mail}.</p>"
    return (f'<p><button type="button" class="btn btn--secondary" data-booking="{config.BOOKING_URL}" aria-controls="booking-{where}">Pick a time</button></p>'
            f'<div id="booking-{where}" data-booking-slot></div>'
            f'<p class="t-caption"><a href="{config.BOOKING_URL}" rel="noopener">Open the booking page</a></p>')


def P(path, title, desc, body, crumbs=None, jsonld=None, nav=None):
    return dict(path=path, title=title, desc=desc, body=body, crumbs=crumbs, jsonld=jsonld or [], nav=nav or path)


# ====================================================================== Home
def home():
    h = hero("AI sales assistant and chief of staff for enterprise revenue teams",
             "Start the day knowing which customer is waiting on you.",
             "Scout reads your CRM, email, calendar and calls, then briefs you before each meeting, reply and call. Nothing is sent without your approval.",
             [BOOK, DAY], visual=mascot_stage("Daily Brief · 8:02 AM", "Reply to Meridian Logistics first. They asked about renewal pricing yesterday."), home=True)

    frags = [("Outlook", "mail", "Ana Ruiz: Could you share the renewal options before tomorrow?"),
             ("Calendar", "calendar", "Tue 10:00 · Meridian renewal check-in"),
             ("Salesforce", "database", "Renewal · Stage: Proposal · Due in 45 days"),
             ("Gong", "phone", "Call note: budget review moved to April"),
             ("ServiceNow", "lifebuoy", "2 open P1 cases on the Meridian account"),
             ("Playbook", "book", "Discounts over 10% need director approval")]
    show = assemble(mocks.daily_brief(), "Scout screenshot: Daily Brief. " + ALT_BRIEF, frags,
                    "Email, calendar, CRM, calls, service and playbook, gathered into one Daily Brief.")

    st = section(metrics(CASE_CAPTION, CASE_STATS, ("Read the case study →", "/customers/financial-technology/")), "section section--tight")

    kg = section(section_head("How Scout knows your pricing rules and promises",
                              "Ask about a discount and Scout finds the rule, the approver and the deal it applies to.")
                 + kg_story([("Connects people, deals and conversations", "People, accounts, deals, conversations and commitments across your systems."),
                             ("Applies your pricing and approval rules", "Your playbook, pricing rules, approvals and guardrails, applied to the deal in front of the seller."),
                             ("You own the knowledge", "Your enterprise owns it, deployed in your AWS, Google Cloud or Azure environment.")],
                            ("See how the knowledge graph works", "/product/enterprise-knowledge-graph/")))

    hidden = section(section_head("What Scout pulls together, task by task")
                     + table("What Scout pulls together, task by task", ["When a seller needs to", "Scout brings together", "So they can"], [
                         ["Prepare for a meeting", "Attendees, last conversations, open commitments, recent changes", "Set a clear goal and next step"],
                         ["Reply to a client email", "The thread, past promises, deal status, approved answers", "Send an accurate, timely reply"],
                         ["Make or return a call", "Reason for the call, open issues, last contact", "Have a focused conversation"],
                         ["Follow up after a meeting", "What was agreed, owners, dates", "Send actions and update the CRM"],
                         ["Progress a proposal or quote", "Requirements, pricing, approvals, terms", "Avoid rework"],
                         ["Review the pipeline", "Activity, risks, stalled steps", "Decide where to spend time"],
                         ["Plan a renewal or expansion", "Service quality from ServiceNow: open cases, SLA performance, escalations", "Address service issues early"]],
                         chips_col=1, cls="moments"))

    people = section(section_head("Who uses Scout and who approves it")
                     + cards([("Chief revenue officer", "Give sellers more time with customers and see which deals need attention.", ("For revenue leaders →", "/solutions/revenue-leaders/")),
                              ("Chief AI officer", "Deploy sales AI with clear data flows, permissions and human approval.", ("For AI leaders →", "/solutions/ai-it-leaders/")),
                              ("Revenue enablement", "Put the playbook and the right content into each seller's day.", ("For enablement →", "/solutions/revenue-enablement/")),
                              ("Chief executive officer", "See what one deployment saved, and where your data goes.", ("See the results →", "/customers/financial-technology/"))],
                             cols=4, icons=["trend", "cpu", "book", "briefcase"], role=True))

    how = section(section_head("How Scout works")
                  + flow([("Connect", "Your CRM, email, calendar, calls and content."),
                          ("Learn", "Your deals, your playbook and your guardrails."),
                          ("Act", "Briefs, preparation, drafts and recommendations."),
                          ("Approve", "The seller decides what is sent or changed.")], label="How Scout works"))

    diff = section(section_head("How Scout is different")
                   + table("How Scout is different", ["Tool", "Typically focused on", "With Scout"], [
                       ["CRM copilot", "Work inside the CRM", "Context across CRM, email, calls and content"],
                       ["Call intelligence", "What was said on calls", "Calls connected to the deal and the next step"],
                       ["General assistant", "Broad help across many tasks", "A daily sales view, your playbook rules and a next step per deal"]], scout_col=2))

    quote = section(quotes("caio"), "section section--tight") if config.QUOTES_APPROVED else ""
    body = (h + show + st + quote + kg + hidden + people + how + diff
            + cta("See Scout with your CRM and playbook", [BOOK, ("Read the results", "/customers/financial-technology/")]))
    ld = [{"@context": "https://schema.org", "@type": "Organization", "name": "Scout", "legalName": "LaunchScout AI", "url": "{SITE}/", "logo": "{SITE}/assets/img/icon-512.png"},
          {"@context": "https://schema.org", "@type": "SoftwareApplication", "name": "Scout", "applicationCategory": "BusinessApplication",
           "operatingSystem": "Web",
           "description": "Scout is an AI sales assistant powered by an Enterprise Knowledge Graph. It gathers what sellers need before every meeting, email and call."}]
    return P("/", "AI Sales Assistant for Enterprise Revenue Teams | Scout",
             "Scout is an AI sales assistant powered by an Enterprise Knowledge Graph. It gathers what sellers need before every meeting, email and call.",
             body, jsonld=ld)


# ====================================================================== Product
def feature(name, tag, text, visual, alt, ic):
    return f'''<article class="feature"><div class="feature__copy" data-reveal="card">
<h3 class="label eyebrow">{name}</h3><p class="feature__tag">{tag}</p><p class="t-body-lg">{text}</p></div>
<div class="feature__viz" data-reveal="mock">{figure(visual, "Screenshot: " + name + ". " + alt, attrs=' data-tilt')}</div></article>'''


def product():
    h = hero("", "AI for sales meetings, email replies, calls and follow-ups",
             "Scout gathers what you need before meetings, during deals and after the sale.",
             [BOOK, DAY])
    phases = [
        ("Prepare: walk in ready", [
            ("Daily Brief", "Lists today’s priorities", "Priorities from email, calendar and CRM.", mocks.daily_brief(False), ALT_BRIEF, "sun"),
            ("Meeting Scheduling", "Books meetings and flags clashes", "Set up meetings and spot conflicts.", mocks.scheduling(),
             "A time finder for the Meridian pricing follow-up shows busy slots, a conflict and a suggested Thursday 2:00 slot.", "calendar"),
            ("Meeting Prep", "Shows history, open deals and content", "Account history, call insights, open deals and content.", mocks.meeting_prep(False), ALT_PREP, "briefcase")]),
        ("Engage: respond and follow through", [
            ("Inbox Assistant", "Drafts replies for you to send", "Drafts with deal context, reviewed and sent by you.", mocks.inbox(False), ALT_INBOX, "inbox"),
            ("Chat and Account Briefing", "Answers questions about any account", "Before a call or reply, ask about accounts, deals, email and meetings.", mocks.chat(),
             "The seller asks which deals have gone quiet. Scout names Altamira Foods and Kite Retail, with no reply in two weeks, and offers follow-up drafts.", "chat"),
            ("Post-Meeting Assistant", "Drafts follow-ups after meetings", "Follow-ups and next steps drafted for approval.", mocks.post_meeting(),
             "A recap of the Meridian check-in lists two next steps with owners and dates and a booked Thursday follow-up, ready to approve and send.", "list-check")]),
        ("Close: keep deals moving", [
            ("Opportunity Assist", "Proposes CRM updates with evidence", "Evidence-backed CRM updates you approve.", mocks.opportunity(),
             "A suggested CRM update moves the close date from March 31 to April 30, with a quote from the client as evidence and an approve button.", "trend"),
            ("Deal Approvals", "Routes discounts for approval", "Route approvals and see where each stands.", mocks.approvals(),
             "A 12% discount request shows its approval path: sent by the seller, waiting on the regional director, then finance.", "route")]),
        ("After the sale: protect the relationship", [
            ("Service Insight", "Shows open support cases",
             "See post-sales service quality from ServiceNow, such as open cases, incidents, SLA performance and escalations, before a renewal or expansion conversation.",
             mocks.service(), "A chart of weekly SLA performance from ServiceNow shows 10 of 12 weeks met, 2 escalations and 2 open priority-one cases.", "lifebuoy")]),
    ]
    body = h
    for k, (title, feats) in enumerate(phases):
        inner = section_head(title) + "".join(feature(*f) for f in feats)
        body += section(inner, "section phase")
    body += cta("Watch these work together", [BOOK, DAY])
    return P("/product/", "AI for Sales Meetings, Emails and Follow-Ups | Scout",
             "See how Scout helps sellers prepare for meetings, reply to client emails, get ready for calls, follow up and check post-sales service quality in ServiceNow.", body)


# ====================================================================== Knowledge graph
def knowledge_graph():
    labels = [("People", "users"), ("Accounts and deals", "building"), ("Conversations", "chat"),
              ("Commitments", "check-circle"), ("Rules and approvals", "sliders"), ("Content", "file")]
    crumbs = [("Home", "/"), ("Product", "/product/"), ("Enterprise Knowledge Graph", "/product/enterprise-knowledge-graph/")]
    h = hero("", "One map of your deals, people and pricing rules",
             "Scout connects your people, accounts, deals, conversations and rules, so every answer reflects the way your business works.",
             [BOOK, DAY], visual=graph_stage(labels), crumbs=crumbs)
    conn = section(section_head("What it connects")
                   + cards([("People", "Sellers, client contacts, approvers and experts."),
                            ("Accounts and deals", "Stage, history, risks and next steps."),
                            ("Conversations", "Emails, meetings and calls, tied to the right deal."),
                            ("Commitments", "What was promised, by whom and by when."),
                            ("Rules and approvals", "Discount thresholds, approval paths and guardrails."),
                            ("Content", "The material that fits this customer and stage.")],
                           cols=3, icons=[i for _, i in labels]))
    why = section(section_head("Why it matters")
                  + table("Why it matters", ["A seller asks", "Search returns", "Scout with the graph returns"], [
                      ["Can I offer this discount?", "A pricing document", "The rule for this deal, who approves it and a prepared request"],
                      ["What did we promise this client?", "Emails that mention them", "Open commitments, their owners and dates"],
                      ["Which deals need attention?", "A CRM report", "Stalled deals, why they stalled and a next step"]], scout_col=2))
    lay = section(section_head("Three layers of knowledge") + layers(LAYERS))
    own = section(statement("Your knowledge stays yours",
                            "Your enterprise always owns its knowledge. Sellers see only what they are already authorized to see.",
                            steps=[("Owned by your enterprise", "lock"), ("Only what each seller is authorized to see", "user-check")]))
    body = h + conn + why + lay + own + cta("See your own deals mapped", [BOOK, ("Architecture for AI leaders", "/solutions/ai-it-leaders/")])
    return P("/product/enterprise-knowledge-graph/", "Enterprise Knowledge Graph for Sales | Scout",
             "Scout’s Enterprise Knowledge Graph connects people, accounts, deals, conversations and sales rules so sellers get answers that fit your business.",
             body, crumbs=crumbs, nav="/product/enterprise-knowledge-graph/")


# ====================================================================== How it works
def how_it_works():
    h = hero("", "How Scout learns your rules and deals",
             "Scout connects your systems, builds an Enterprise Knowledge Graph of how you sell, and acts with your approval.", [BOOK, DAY])
    steps = section(section_head("Four steps") + flow([
        ("Connect", "CRM, email, calendar, calls and content."),
        ("Learn", "The Enterprise Knowledge Graph links your deals, people, rules and commitments."),
        ("Act", "Briefs, drafts and recommendations."),
        ("Approve", "People decide what is sent or changed.")], label="Four steps"))
    ex = section(section_head("One example: a discount request", "How Scout handles it, step by step.") + flow([
        ("The email", "A client asks for a discount on an open deal."),
        ("The rule", "Scout finds the discount rule that applies."),
        ("The approver", "It identifies who must approve and prepares the request."),
        ("Your decision", "You review it and send it.")], numbered=False, label="A discount request"))
    lay = section(section_head("Three layers of knowledge") + layers(LAYERS))
    body = h + steps + ex + lay + cta("See it with your process", [BOOK, ("Architecture for AI leaders", "/solutions/ai-it-leaders/")])
    return P("/how-it-works/", "How an AI Sales Chief of Staff Works | Scout",
             "How Scout connects your CRM, email, calendar, calls and playbook, recommends the next step and waits for the seller to approve it.", body)


# ====================================================================== Demo
STEPS = [
    ("Morning", "Daily Brief", "The Daily Brief flags a customer waiting on a reply.", "What should I focus on today?",
     "Reply to Meridian Logistics first. They asked about renewal pricing yesterday.", "sun"),
    ("Before the call", "Meeting Prep", "Meeting Prep shows history, people, open deals and questions to ask.", "Prepare me for my 10:00 with Meridian.",
     "One open renewal, two contacts attending. Ask about their expansion timing.", "calendar"),
    ("After the call", "Post-Meeting Assistant", "Scout drafts the recap, records next steps and books the follow-up. Maya approves.",
     "Draft the recap and book a follow-up.", "Recap drafted and two next steps noted. Approve to send.", "list-check"),
    ("Deal update", "Opportunity Assist and Deal Approvals", "Opportunity Assist proposes a new close date with evidence, and a discount goes for approval.",
     "What should change on this deal?", "Move the close date: the client mentioned a later budget review. The discount needs approval.", "trend"),
    ("Ask anything", "Chat", "Chat finds the deals that need a nudge.", "Which of my deals have gone quiet?",
     "Two deals have had no reply in two weeks. Here are suggested follow-ups.", "chat"),
    ("Next morning", "Daily Brief", "The brief reflects what changed.", "What changed since yesterday?",
     "The discount was approved. Send Meridian the updated terms.", "sun"),
]


def demo_tabs():
    tabs, panels = "", ""
    n = len(STEPS)
    for k, (name, feat, line, ask, ans, ic) in enumerate(STEPS):
        sel = "true" if k == 0 else "false"
        ti = "0" if k == 0 else "-1"
        hid = "" if k == 0 else " hidden"
        tabs += (f'<button type="button" role="tab" id="step-{k+1}" aria-controls="panel-{k+1}" aria-selected="{sel}" tabindex="{ti}">'
                 f'<span class="steps__n" aria-hidden="true">{k+1}</span><span>{name}<small>{feat}</small></span></button>')
        nxt = STEPS[(k + 1) % n][0]
        panels += f'''<div class="demo__panel lg" role="tabpanel" id="panel-{k+1}" aria-labelledby="step-{k+1}" tabindex="0"{hid}>
<div class="demo__meta"><span class="pill">{feat}</span><span class="t-caption muted">Step {k+1} of {n}</span></div>
<h3 class="t-title-2">{name}</h3><p class="demo__line" data-demo-line>{line}</p>
<div class="chat"><div class="bubble bubble--user" data-demo-bubble><span class="bubble__who">Maya asks</span>{ask}</div>
<div class="bubble bubble--scout" data-demo-bubble><span class="bubble__who">{logo(18)}Scout answers</span>{ans}</div></div>
<div class="demo__foot"><button type="button" class="btn btn--primary" data-next aria-describedby="next-hint-{k+1}">Next{icon("arrow", "icon icon--arrow")}</button><span class="sr-only" id="next-hint-{k+1}">Goes to {nxt}</span></div></div>'''
    # The runway gives the sticky card room to scroll through; main.js sizes it and switches the step as you scroll
    return f'''<div class="demo-runway" data-demo-runway><div class="demo" data-demo><div class="steps lg" role="tablist" aria-label="Six steps" aria-orientation="vertical">{tabs}</div>
<div class="demo__panels">{panels}</div></div></div>'''


def demo():
    h = hero("", "A day with an AI sales assistant",
             "Follow Maya Chen, a fictional seller, and her account Meridian Logistics, also fictional. Pick a step.")
    six = section(section_head("Six steps") + demo_tabs())
    body = h + six + cta("See it with your own accounts", [BOOK])
    return P("/demo/", "AI Sales Assistant Demo: A Seller's Day | Scout",
             "Follow one seller's day with Scout, from the morning brief and meeting prep to follow-up and CRM updates, using a fictional account.", body)


# ====================================================================== Integrations
def integrations():
    h = hero("", "An AI assistant for Salesforce and your whole sales stack",
             "Scout can integrate with the providers below. Keep the systems you have.", [BOOK])
    rows = [
        ["CRM", "Salesforce, Microsoft Dynamics 365, HubSpot, Oracle, SAP, Zoho CRM, Pipedrive", "Accounts, deals, tasks", "Updates you approve"],
        ["Email and calendar", "Microsoft 365, Google Workspace", "Messages and events", "Drafts and meetings you approve"],
        ["Messaging and meetings", "Microsoft Teams, Slack, Zoom, Google Meet, Webex", "Conversation context", "Nothing"],
        ["Call intelligence", "Gong, Clari Copilot, Chorus", "Call insights", "Nothing"],
        ["Sales engagement", "Outreach, Salesloft", "Outreach history", "Nothing"],
        ["Sales content", "Highspot, Seismic, Showpad", "Content to recommend", "Nothing"],
        ["Documents", "SharePoint, OneDrive, Google Drive, Box, Dropbox", "Account files", "Nothing"],
        ["Contracts", "DocuSign, Adobe Acrobat Sign, Ironclad", "Contract status", "Nothing"],
        ["Quoting and billing", "Salesforce Revenue Cloud, DealHub, Conga, NetSuite, Zuora", "Quotes and renewals", "Nothing"],
        ["Post-sales service quality", "ServiceNow", "Cases, incidents, SLA performance, escalations", "Nothing"],
        ["Other service desks", "Zendesk, Jira Service Management", "Open issues", "Nothing"],
        ["Data", "Databricks, Snowflake, BigQuery, Microsoft Fabric", "Revenue context", "Nothing"]]
    t = section(section_head("What Scout reads and writes")
                + table("What Scout reads and writes", ["System", "Can integrate with", "Reads", "Writes"], rows,
                        note="Using something else? We connect through APIs or MCP servers. Product names belong to their owners; listing them does not imply a partnership."))
    body = h + t + cta("Tell us what you run", [BOOK])
    return P("/integrations/", "AI Sales Assistant for Salesforce and CRM | Scout",
             "Scout is designed to work with Salesforce, other major CRMs, email, calls, content tools and ServiceNow, without replacing them.", body)


# ====================================================================== Solutions
def revenue_leaders():
    crumbs = [("Home", "/"), ("Revenue leaders", "/solutions/revenue-leaders/")]
    h = hero("", "Cut admin time and see which deals have gone quiet",
             "For chief revenue officers and chief executives who need time back for customers and a clearer view of deals.",
             [BOOK, ("Read the case study", "/customers/financial-technology/")], crumbs=crumbs,
             visual=figure(mocks.pipeline(), ALT_PIPELINE))
    st = section(metrics(CASE_CAPTION, CASE_STATS, ("Read the case study →", "/customers/financial-technology/")), "section section--tight")
    ch = section(section_head("What changes") + cards([
        ("More time with customers", "Less searching, note taking and CRM upkeep."),
        ("Faster response", "Waiting customers surface in the daily brief."),
        ("Better pipeline data", "Sellers approve evidence-backed updates as they work."),
        ("Fewer quiet deals", "Ask which deals have gone silent and act on them.")], cols=4, icons=["users", "zap", "database", "bell"]))
    bc = section(section_head("The business case") + table("The business case", ["Question", "Answer"], [
        ["Where does the value come from?", "Admin time returned to selling and faster customer follow-up."],
        ["What is the risk?", "Sellers approve changes, and Scout runs in your cloud."],
        ["How long to first value?", "An estimated 2 months to a working pilot, and wider rollout in under 3 months."],
        ["Who owns the knowledge?", "You do. Your enterprise always owns its knowledge."]]))
    quote = section(quotes("sales"), "section section--tight") if config.QUOTES_APPROVED else ""
    body = h + st + quote + ch + bc + cta("See it on your pipeline", [("Book an executive briefing", "/book-a-demo/"), ("Read the case study", "/customers/financial-technology/")])
    return P("/solutions/revenue-leaders/", "Sales Productivity AI for Revenue Leaders | Scout",
             "For CROs: reduce seller admin work, keep CRM data current and see which deals need attention, with AI that sellers use in their daily routine.",
             body, crumbs=crumbs)


def ai_it_leaders():
    crumbs = [("Home", "/"), ("AI and IT leaders", "/solutions/ai-it-leaders/")]
    h = hero("", "What your AI and security teams need to approve Scout",
             "Clear data flows, the access rules you already have and a person approving every change.",
             [("Get the architecture brief", "/book-a-demo/"), ("Security details", "/security/")], crumbs=crumbs, visual=figure(mocks.cloud(), ALT_CLOUD))
    arch = section(section_head("Architecture") + flow([
        ("Seller", "Uses the Scout app with company sign-in."),
        ("Scout agents", "Claude, through your cloud's model service."),
        ("Enterprise Knowledge Graph", "Rules, relationships and personal context."),
        ("Your systems", "CRM, email, calls and content, reached with the user's permissions.")],
        numbered=False, label="Architecture",
        caption="Everything runs in your cloud environment. Actions that change records wait for approval."))
    rows = [["Models", "Claude. Hosting depends on your cloud."],
            ["Permissions", "Users see only what they are already authorized to see."],
            ["Human oversight", "Drafts are reviewed and changes are approved."],
            ["Audit trail", "Actions and reasoning are logged for review."]]
    if config.SECURITY_CONFIRMED:
        rows += [["Testing before release", bullets(config.TESTING)], ["Retention", bullets(config.RETENTION)]]
    gov = section(section_head("Governance") + table("Governance", ["Topic", "Approach"], rows))
    quote = section(quotes("it"), "section section--tight") if config.QUOTES_APPROVED else ""
    body = h + arch + gov + quote + cta("Review the architecture with us", [("Get the architecture brief", "/book-a-demo/"), ("Security details", "/security/")])
    return P("/solutions/ai-it-leaders/", "Governed Sales AI for AI and IT Leaders | Scout",
             "For Chief AI Officers and IT leaders: sales AI deployed in your cloud, with clear data flows, user permissions and human approval.",
             body, crumbs=crumbs)


def enablement():
    crumbs = [("Home", "/"), ("Revenue enablement", "/solutions/revenue-enablement/")]
    h = hero("", "Put your playbook where sellers already work",
             "Put your playbook and content where sellers already work.", [("See a rollout plan", "/book-a-demo/"), DAY], crumbs=crumbs,
             visual=figure(mocks.enablement(), ALT_ENABLE))
    ch = section(section_head("What changes") + cards([
        ("Playbook in the flow of work", "Rules and thresholds shape what sellers see."),
        ("Content at the right moment", "Meeting Prep surfaces relevant material from your content system."),
        ("Support for newer sellers", "Account history and suggested questions before each call."),
        ("Higher adoption", "One daily starting point instead of another tool to check.")], cols=4, icons=["book", "file", "seedling", "target"]))
    ro = section(section_head("Rollout plan") + flow([
        ("Pick a team", "Choose use cases and a baseline."), ("Connect", "Systems and playbook."),
        ("Pilot", "Train, collect feedback, measure."), ("Expand", "Add teams and business units.")], label="Rollout plan"))
    body = h + ch + ro + cta("Plan a rollout", [("See a rollout plan", "/book-a-demo/"), DAY])
    return P("/solutions/revenue-enablement/", "AI Sales Enablement in the Seller's Day | Scout",
             "For revenue enablement teams: put your playbook, rules and the right content into each seller's meeting prep and follow-up.",
             body, crumbs=crumbs)


# ====================================================================== Security
def security():
    h = hero("", "Sales AI deployed in your own cloud",
             "We build and deploy Scout in your environment, and tell you what is processed, where and for how long.",
             [BOOK, ("For AI and IT leaders", "/solutions/ai-it-leaders/")], visual=figure(mocks.cloud(), ALT_CLOUD))
    df = section(section_head("Data flow") + flow([
        ("Your systems", "Data stays at its source."),
        ("Scout in your cloud", "Gathers context with the user's permissions."),
        ("Model service", "Processes the request under the terms of the model and hosting option you choose."),
        ("Your user", "Reviews and approves.")], numbered=False, label="Data flow"))
    mh = section(section_head("Model hosting by cloud") + table("Model hosting by cloud", ["Your cloud", "Supported model service"], [
        ["AWS", "Amazon Bedrock"], ["Google Cloud", "Vertex AI"], ["Microsoft Azure", "Microsoft Foundry, using the Azure-hosted option"]],
        note='Retention and data processor depend on the model and hosting option. Some Claude models keep content for up to 30 days for safety review. We confirm these in writing before deployment. <a href="/resources/deploy-sales-ai-in-your-own-cloud/">Read what stays in your cloud</a>.'))
    rows = [["Ownership", "Your enterprise always owns its knowledge"], ["Access", "Your sign-in and existing permissions"],
            ["Approval", "A person approves drafts and record changes"], ["Audit logs", "Actions are recorded for review"]]
    if config.SECURITY_CONFIRMED:
        rows += [["Encryption", bullets(config.ENCRYPTION)], ["Retention", bullets(config.RETENTION)]]
    rows.append(["Security assessment", config.ASSESSMENT])
    ct = section(section_head("Controls") + table("Controls", ["Control", "Detail"], rows))
    body = h + df + mh + ct + cta("Bring your security team", [BOOK, ("For AI and IT leaders", "/solutions/ai-it-leaders/")])
    return P("/security/", "Sales AI Security: Deployed in Your Cloud | Scout",
             "How Scout is deployed in your AWS, Google Cloud or Azure environment, where data flows, which models are used and what you control.", body)


# ====================================================================== Case study
def case_study():
    crumbs = [("Home", "/"), ("Case study", "/customers/financial-technology/")]
    h = hero("Case study · Global financial technology company", "A daily sales assistant for about 2,000 reps",
             "A Claude-powered sales intelligence agent built around the seller's day, for about 2,000 sales reps.",
             [BOOK], crumbs=crumbs)
    st = section(metrics(CASE_CAPTION, CASE_STATS), "section section--tight")
    chal = section(section_head("The challenge") + cards([
        ("Information in many places", "Email, calendar, CRM, call insights and content sat in separate tools."),
        ("Slow preparation", "Getting ready for a conversation meant searching across them."),
        ("Trust and control", "The assistant had to respect each seller's access.")], icons=["layers", "clock", "shield"]))
    built = section(section_head("What we built") + cards([
        ("Daily Brief", "Prioritizes email, calendar and CRM context."),
        ("Meeting Prep", "Account context, call insights and content."),
        ("Inbox Assistant", "Drafts replies for review."),
        ("Chat", "Answers about accounts, deals, email and meetings."),
        ("Opportunity Assist", "CRM updates with evidence, for approval.")], cols=3, icons=["sun", "calendar", "inbox", "chat", "trend"]))
    env = section(section_head("Their environment") + cards([
        ("Connected systems", "Salesforce, Microsoft 365, Gong and Highspot."),
        ("Their cloud", "The client's own AWS environment."),
        ("Seller in control", "Authorized access, reviewed drafts and approved changes.")], icons=["graph", "cloud", "user-check"]))
    quote = section(quotes("caio", "it", "sales"), "section section--tight") if config.QUOTES_APPROVED else ""
    body = h + st + quote + chal + built + env + cta("See what this looks like for your team", [BOOK])
    return P("/customers/financial-technology/", "AI Sales Assistant Case Study: Fintech | Scout",
             "Early results from an AI sales assistant deployment at a global financial technology company: usage, admin time and customer responsiveness.",
             body, crumbs=crumbs, nav="/customers/financial-technology/")


# ====================================================================== About
def about():
    h = hero("About us · Started September 2026", "Built by sales and transformation leaders",
             "Scout was started in September 2026 by sales and transformation leaders.", [BOOK])
    why = section(statement("Why we built Scout", "Sellers lose hours finding context, updating systems and chasing approvals. Scout does that preparation for them."))
    founders = section(section_head("Founders") + cards([
        ("Enterprise sales leader", "An executive who has led major enterprise sales teams and run start-ups as they scaled."),
        ("Transformation leader", "More than 20 years in technology, including top-tier management consulting. Co-founded an enterprise platform services firm, grew it past 30 enterprise deals and led it to acquisition.")],
        cols=2))
    mission = section(statement("Our mission", "To give every seller a chief of staff, so their time goes to customers."))
    beliefs = section(section_head("What we believe") + cards([
        ("Start with the seller", "Tools should fit the sales day."), ("The seller decides", "Scout recommends. People approve."),
        ("Your data is yours", "We deploy in your environment.")]))
    body = h + why + founders + mission + beliefs + cta("See Scout on a day like yours", [BOOK])
    return P("/about/", "About Scout: Built by Sales and Transformation Leaders",
             "Scout was started in September 2026 by sales and transformation leaders. Why we built it and what our mission is.", body)
# ====================================================================== FAQ
FAQS = [
    ("What is an AI sales assistant?", 'An AI sales assistant is software that helps sellers prepare, respond and follow through. Scout goes further as a chief of staff: it reads your <a href="/integrations/">CRM, email, calendar and calls</a>, learns your playbook and suggests the next step on each deal. See the <a href="/product/">features</a> or <a href="/compare/">how it compares</a>.'),
    ("What is the Enterprise Knowledge Graph?", "A connected map of your people, accounts, deals, conversations and sales rules. Scout uses it to explain what matters on a deal and what to do next."),
    ("What is an AI sales chief of staff?", "An assistant that looks across the whole sales day, not one task. It tells a seller what needs attention, prepares the work and waits for approval."),
    ("How is Scout different from a CRM copilot?", "A CRM copilot usually works inside the CRM. Scout brings together CRM, email, calls and content around each deal."),
    ("Does Scout work with Salesforce?", "Scout is designed to work with Salesforce and other major CRMs. Ask us which connections are available for your setup."),
    ("Does Scout replace our CRM?", "No. Your CRM stays the system of record, and Scout works with it."),
    ("How long until we see value?", "We estimate a working pilot in 2 months and wider rollout in under 3 months. Timing depends on system access and security approvals."),
    ("Who owns the knowledge?", "Your enterprise, always. That includes your playbook, rules and the knowledge built from your data."),
    ("How does rollout work?", "Pick a team, connect systems, pilot, then expand. We estimate wider rollout in under 3 months."),
    ("Where does our data go?", "Scout runs in your cloud. The model service may retain some content for safety review, depending on the model. We confirm the terms before deployment."),
    ("Which systems are supported?", 'See the <a href="/integrations/">integrations page</a> for what we can connect.'),
    ("What will Scout not do?", "It does not send messages or change records without approval."),
    ("Do sellers need training?", "Very little. We estimate a one-hour session for each team, with support during the first two weeks."),
]


def faq_page():
    import re
    h = hero("", "Questions buyers ask about Scout", "Value, rollout, ownership, data, systems and limits.")
    body = h + section(section_head("Answers") + faq(FAQS)) + cta("Ask us anything", [BOOK])
    ld = [{"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in FAQS]}]
    return P("/faq/", "AI Sales Assistant FAQ: Data, CRM and Rollout | Scout",
             "Answers on what an AI sales assistant does, which CRMs Scout works with, where your data goes, approvals and rollout.", body, jsonld=ld)


# ====================================================================== Resources
def resources():
    h = hero("", "Guides for revenue and AI leaders", "Guides on seller preparation and running sales AI in your own cloud.")
    g = section(section_head("Latest guides") + cards([
        ("The hidden work before every sales action", "Why sellers lose time gathering information before they can prepare, reply or follow up.", ("Read the guide →", "/resources/reduce-sales-information-gathering/")),
        ("Sales AI in your own cloud: what stays there", "What to check about processors and retention before you deploy.", ("Read the guide →", "/resources/deploy-sales-ai-in-your-own-cloud/"))],
        cols=2, icons=["search", "cloud"]))
    body = h + g + cta("Want to talk it through?", [BOOK])
    return P("/resources/", "Sales AI Guides and Resources | Scout",
             "Guides on cutting the time sellers spend gathering information, and on deploying sales AI in your own cloud.", body)


def compare():
    h = hero("", "Scout compared with other sales AI tools",
             "Many teams use several of these together. This shows where each usually focuses.", [BOOK])
    t = section(section_head("Side by side") + table("Side by side", ["", "CRM copilot", "Call intelligence", "General assistant", "Scout"], [
        ["Usual focus", "Work inside the CRM", "Calls and meetings", "Broad help across many tasks", "The whole sales day"],
        ["Starting point", "A record", "A recording", "A question, with connected data", "A daily brief"],
        ["Company playbook", "Varies", "Varies", "Usually set up by you", "Built into the Enterprise Knowledge Graph"],
        ["Deployment", "Varies", "Varies", "Varies", "Built in your cloud"]], scout_col=4))
    body = h + t + cta("See the difference on your deals", [BOOK])
    return P("/compare/", "Scout vs CRM Copilots and Call Intelligence Tools",
             "How an AI sales chief of staff differs from CRM copilots, call intelligence and general AI assistants.", body)


# ====================================================================== Guides
def _article_ld(headline, desc):
    return {"@context": "https://schema.org", "@type": "Article", "headline": headline, "description": desc,
            "publisher": {"@type": "Organization", "name": "Scout"}}


def guide_info():
    crumbs = [("Home", "/"), ("Resources", "/resources/"), ("The hidden work before every sales action", "/resources/reduce-sales-information-gathering/")]
    h = hero("", "The hidden work before every sales action",
             "Before a seller can move a deal forward, they usually have to assemble the facts. That is true before a meeting, and equally before replying to a client email, returning a call or sending a proposal.",
             crumbs=crumbs)
    tbl = table("What each moment needs", ["Sales activity", "Information to assemble", "Outcome"], [
        ["Preparing for a meeting", "Attendees, last conversations, open commitments, recent changes", "A clear goal and next step"],
        ["Replying to a client email", "The thread, past promises, deal status, approved answers", "An accurate, timely reply"],
        ["Returning or making a call", "Reason for the call, open issues, last contact", "A focused conversation"],
        ["Following up after a meeting", "What was agreed, owners, dates", "Actions sent and CRM updated"],
        ["Sending a proposal or quote", "Requirements, pricing, approvals, terms", "A document that needs no rework"],
        ["Reviewing pipeline", "Activity, risks, stalled steps", "A decision on where to spend time"]])
    art = f'''<article class="article prose lg" style="padding:clamp(24px,5vw,56px);border-radius:var(--r-xl)">
<h2>Why it takes so long</h2><p>The facts sit in different places. The latest promise may be in an email, the objection in a call recording, the price in a quote and the stage in the CRM. Some answers live only with a colleague. The seller has to find each piece, work out which is current and join them up.</p>
<h2>What each moment needs</h2>{tbl}
<h2>Four questions before any action</h2><ul><li>What is the client waiting for?</li><li>What did we last say or promise?</li><li>What has changed since then?</li><li>What should happen next, and who owns it?</li></ul>
<h2>How to cut the gathering</h2><ul><li>Agree one place for commitments and next steps, and record them the same day.</li><li>Keep approved answers to common questions where sellers can find them.</li><li>Write a short account summary that the whole deal team updates.</li><li>Connect email, calendar, CRM, calls and content so information can be pulled together.</li></ul>
<h2>Where AI helps</h2><p>An assistant can collect the history for the task in hand, point to where each fact came from and draft the reply, brief or follow-up. The seller checks it, decides and sends. <a href="/demo/">See a seller's day with Scout</a>.</p>
</article>'''
    desc = "Sales reps lose time gathering information before they can prepare, reply or follow up. See what each moment needs and how to cut the work."
    body = h + section(art) + cta("See how Scout assembles it for you", [BOOK])
    return P("/resources/reduce-sales-information-gathering/", "Reduce Time Sales Reps Spend Searching | Scout", desc, body,
             crumbs=crumbs, jsonld=[_article_ld("The hidden work before every sales action", desc)], nav="/resources/")


def guide_cloud():
    crumbs = [("Home", "/"), ("Resources", "/resources/"), ("Deploying sales AI in your own cloud", "/resources/deploy-sales-ai-in-your-own-cloud/")]
    h = hero("", "Deploying sales AI in your own cloud: what stays there",
             "Deploying in your own cloud gives you control of the application and its connections, but the model you choose decides who processes prompts and what is kept. This guide covers Claude models, as documented on 28 December 2026.",
             crumbs=crumbs)
    ext = lambda href, label: f'<a href="{href}" rel="noopener">{label}</a>'
    bed = "https://docs.aws.amazon.com/bedrock/latest/userguide/anthropic-efs-enterprise-data-controls.html"
    gcp = "https://docs.cloud.google.com/gemini/platform/resources/zero-data-retention"
    ms = "https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/claude-models/data-privacy"
    tbl = table("The three routes", ["Route", "Who processes prompts", "Retention to check"], [
        [ext(bed, "Amazon Bedrock"), "AWS runs the service", "Claude Fable, Mythos and Opus 5.6 require retention for safety review, deleted after 30 days in Amazon-managed storage"],
        [ext(gcp, "Google Cloud"), "Depends on the model's terms", "Opus 5.6, Fable, Mythos and some verification-program use log prompts for up to 30 days by default"],
        [ext(ms, "Microsoft Foundry"), "Anthropic, as independent data processor", "Set by Anthropic's terms"]])
    art = f'''<article class="article prose lg" style="padding:clamp(24px,5vw,56px);border-radius:var(--r-xl)">
<h2>The three routes</h2>{tbl}
<h2>Foundry has two hosting options</h2><p>With Hosted on Azure, Microsoft states that prompts and outputs are processed on Azure and do not leave it. With Hosted on Anthropic infrastructure, data may be processed outside Azure. In both cases Anthropic is the data processor, so review its terms as well as Microsoft's.</p>
<h2>Storage for retained data</h2><p>On Bedrock, the {ext(bed, "Enterprise Frontier Safeguards option")}, in preview, keeps retained content in your own storage with your own key. Google offers zero data retention for eligible projects, with terms defined by Anthropic.</p>
<h2>Training</h2><p>Google states that it {ext(gcp, "will not train models on your data")} without permission. Confirm the equivalent term for your chosen route in the contract.</p>
<h2>Questions to put to any vendor</h2><ul><li>Which exact model and hosting option will you use?</li><li>Who is the data processor for prompts and outputs?</li><li>What is retained, for how long, where and who can review it?</li><li>Which data leaves our cloud, including logs, telemetry and support access?</li><li>Does a model upgrade change any of these answers?</li><li>Which connected systems send data outside our environment?</li></ul>
<p>The last question matters for sales AI, because CRM, email and call tools are often hosted by other companies.</p>
</article>'''
    desc = "Running sales AI in AWS, Google Cloud or Azure does not by itself settle where data goes. Here is what to check."
    body = h + section(art) + cta("Review your setup with us", [BOOK])
    return P("/resources/deploy-sales-ai-in-your-own-cloud/", "Deploy Sales AI in Your Own Cloud: Data Guide", desc, body,
             crumbs=crumbs, jsonld=[_article_ld("Deploying sales AI in your own cloud: what stays there", desc)], nav="/resources/")


# ====================================================================== Book a demo
def book():
    h = hero("", "Book a demo of Scout", "Tell us how your team sells.")
    roles = ["Chief revenue officer", "Chief AI officer", "Revenue enablement", "Chief executive officer", "Other"]
    opts = '<option value="">Choose a role</option>' + "".join(f"<option>{r}</option>" for r in roles)

    def field(id_, label, type_="text", ac="", extra=""):
        return f'''<div class="field"><label for="{id_}">{label} <span class="req">(required)</span></label>
<input class="input" id="{id_}" name="{id_}" type="{type_}" autocomplete="{ac}" required aria-describedby="{id_}-err"{extra}>
<p class="error" id="{id_}-err" hidden>{icon("alert")}<span></span></p></div>'''

    form = f'''<div class="form-card lg-thick" data-reveal="scale"><form class="form" id="demo-form" novalidate name="demo" method="post" data-netlify="true" netlify-honeypot="website" data-endpoint="/" aria-labelledby="form-title">
<input type="hidden" name="form-name" value="demo">
<h2 class="sr-only" id="form-title">Request a demo</h2>
<div class="error-summary" id="error-summary" tabindex="-1" hidden><h2>There is a problem</h2><ul></ul></div>
<div class="form-row">{field("name", "Name", ac="name")}{field("email", "Work email", "email", "email", ' inputmode="email"')}</div>
<div class="form-row">{field("company", "Company", ac="organization")}
<div class="field"><label for="role">Role <span class="req">(required)</span></label><select class="select" id="role" name="role" required aria-describedby="role-err">{opts}</select><p class="error" id="role-err" hidden>{icon("alert")}<span></span></p></div></div>
{field("crm", "CRM you use", ac="off")}
<div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<div class="field"><label class="check" for="consent"><input type="checkbox" id="consent" name="consent" required aria-describedby="consent-err"><span>I agree to be contacted, under the <a href="/privacy/">privacy policy</a>. <span class="req">(required)</span></span></label>
<p class="error" id="consent-err" hidden>{icon("alert")}<span></span></p></div>
<div><button class="btn btn--primary btn--lg" type="submit">Request a demo{icon("arrow", "icon icon--arrow")}</button></div>
<p class="t-caption muted" role="status" id="form-status"></p>
</form>
<div class="confirm" id="form-confirm" hidden><h2 tabindex="-1">{icon("check-circle", "icon icon--24")} Thanks, your request is in</h2><p>We reply within one business day.</p>{booking("confirm")}</div></div>'''
    nxt = f'''<div class="stack"><h2 class="t-title-2">What happens next</h2><div class="next-steps">
<div class="card lg" data-reveal="card"><div><h3>1. We reply</h3><p>Within one business day.</p></div></div>
<div class="card lg" data-reveal="card"><div><h3>2. A working session</h3><p>See Scout on a sales day like yours.</p></div></div>
<div class="card lg" data-reveal="card"><div><h3>3. A pilot</h3><p>One team, a baseline and agreed measures.</p></div></div>
<div class="card lg card--highlight" data-reveal="card"><span class="layer__n" aria-hidden="true">{icon("calendar")}</span><div><h3>Pick a time</h3>{booking("side")}</div></div></div></div>'''
    body = h + section(f'<div class="grid grid--2" style="align-items:start;gap:var(--s-7)">{form}{nxt}</div>')
    return P("/book-a-demo/", "Book a Demo of Scout, the AI Sales Assistant",
             "Book a Scout demo and see how an AI sales assistant would fit your CRM, sales process and cloud environment.", body)


def _legal(path, title, desc, sections):
    h = hero("", title, f"Effective {config.LEGAL_DATE}.")
    inner = "".join((f"<h2>{t}</h2>" if t else "") + body for t, body in sections)
    art = f'<article class="article prose lg" style="padding:clamp(24px,5vw,56px);border-radius:var(--r-xl)">{inner}</article>'
    return P(path, f"{title} | Scout", desc, h + section(art))


_MAIL = f'<a href="mailto:{config.CONTACT_EMAIL}">{config.CONTACT_EMAIL}</a>'


def privacy():
    p = lambda t: f"<p>{t}</p>"
    return _legal("/privacy/", "Privacy policy", "How LaunchScout AI handles the information you give on this website.", [
        ("Who we are", p(f"LaunchScout AI (“Scout”, “we”) runs this website. Contact: {_MAIL}.")),
        ("What we collect", p("When you request a demo: name, work email, company, role and CRM. When you book a time: the booking details you enter. Our hosting provider records technical logs such as IP address and browser type.")),
        ("Why", p("To reply to you, arrange and run demos, and keep the site secure. We rely on your consent and our legitimate business interest. We do not sell personal information or use it for third-party advertising.")),
        ("Who processes it", p("Netlify (hosting and forms) and Google (email and calendar), acting for us. We also disclose information if the law requires it.")),
        ("Where", p("Our providers may process data outside your country, including in the United States, with appropriate safeguards.")),
        ("Retention", p("We keep enquiry data for up to 24 months after our last contact, then delete it.")),
        ("Security", p("We use encryption in transit and limit access to people who need it.")),
        ("Your rights", p(f"You may ask to access, correct or delete your information, or withdraw consent. Email {_MAIL}. We reply within 30 days. You may also complain to your privacy regulator, including under PIPEDA, GDPR or India’s DPDP Act.")),
        ("Children", p("This site is for business users and is not directed at anyone under 18.")),
        ("Changes", p("We post updates on this page with a new effective date."))])


def cookies():
    return _legal("/cookies/", "Cookie policy", "This website sets no cookies of its own and uses no advertising or analytics trackers.", [
        ("", "<p>This website does not set its own cookies and uses no advertising or analytics trackers.</p>"
             "<p>The booking calendar is provided by Google. It loads only when you choose to open it, and Google may then set cookies under its own privacy policy. You can block or delete cookies in your browser.</p>"
             "<p>If we add analytics, we will update this policy and ask for consent where required.</p>")])


def terms():
    items = [("Acceptance", "Using this site means you accept these terms."),
             ("Information only", "Content is general information, not an offer or a warranty about the product."),
             ("Results", "Reported results come from one deployment. Yours may differ."),
             ("Intellectual property", "The site, the Scout name and its content belong to LaunchScout AI or its licensors."),
             ("Acceptable use", "Do not disrupt, probe, scrape or misuse the site."),
             ("Third-party links", "We are not responsible for other sites."),
             ("Disclaimer and liability", "The site is provided as is. To the extent the law allows, we are not liable for indirect or consequential loss."),
             ("Governing law", "Ontario, Canada, and the federal laws that apply there."),
             ("Contact", _MAIL)]
    lis = "".join(f"<li><strong>{a}.</strong> {b}</li>" for a, b in items)
    return _legal("/terms/", "Terms of use", "The terms for using the Scout website.", [("", f"<ul>{lis}</ul>")])


def not_found():
    h = hero("Page not found", "We could not find that page", "The link may be old or mistyped.", [("Go to the home page", "/"), BOOK])
    return P("/404.html", "Page not found | Scout", "This page does not exist.", h)


ALL = [home, product, knowledge_graph, how_it_works, demo, integrations, revenue_leaders, ai_it_leaders, enablement,
       security, case_study, about, faq_page, resources, compare, guide_info, guide_cloud, book, privacy, cookies, terms, not_found]
