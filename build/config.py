"""Launch switches. Nothing that still needs confirming is published until it is switched on here
(master spec, 29 December 2026, "Still to confirm").

Preview the gated content locally:  SCOUT_PREVIEW_UNCONFIRMED=1 python3 build/build.py
"""
import os

_PREVIEW = os.environ.get("SCOUT_PREVIEW_UNCONFIRMED") == "1"

# Set True once a developer confirms each line below is true of the product today.
# Delete any line that is not true.
SECURITY_CONFIRMED = False or _PREVIEW
# Set True once the client approves each quote and attribution in writing.
QUOTES_APPROVED = False or _PREVIEW

CONTACT_EMAIL = "contact@launchscout.ai"
# Google Calendar appointment schedule URL ("Scout demo"). Empty until it exists: the page then offers email instead.
BOOKING_URL = ""
# Date shown on the privacy, cookie and terms pages.
LEGAL_DATE = "29 December 2026"

ENCRYPTION = [
    "Data in transit is encrypted with TLS 1.2 or higher.",
    "Data at rest is encrypted with AES-256.",
    "Keys can be customer-managed in AWS KMS, Google Cloud KMS or Azure Key Vault.",
]
RETENTION = [
    "Scout’s logs and records follow your retention schedule. Model-service retention depends on the model and hosting option, confirmed in writing.",
    "Typical settings: application logs 90 days, audit records 12 months, deletion within 30 days of contract end.",
]
ASSESSMENT = "Scout deploys into your cloud, so you assess it under your own security programme, such as ISO 27001 or SOC 2."
OWASP = "https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/"
TESTING = [
    "Answers are scored against an agreed test set for accuracy and grounding in source records.",
    "Permission tests check that users only see data they are already authorised to see.",
    f'Red-team tests cover prompt injection and excessive agency, using the <a href="{OWASP}" rel="noopener">OWASP Top 10 for LLM Applications 2026</a> and the OWASP agentic list.',
    "The test set is re-run before any model, prompt or retrieval change is released.",
    "A person approves drafts and record changes before they take effect.",
]

QUOTES = {
    "caio": ("We have tried this three different times ourselves with different teams, but this is the first time we’ve been able to reach scale.",
             "Chief AI Officer, global financial technology company"),
    "it": ("This tool leapfrogs Copilot and gives us a lot more control.",
           "VP of Enterprise IT Platforms, global financial technology company"),
    "sales": ("The way the features have been assembled really resonates with the sales process we have built.",
              "Head of Business Unit Sales, global financial technology company"),
}
