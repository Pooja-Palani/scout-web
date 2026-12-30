# Scout UI rules

Single source of truth for every UI change on the Scout website and product UI.
If a rule here conflicts with a reference image, this file wins. The owner's master spec of 29 December 2026 set the copy and launch rules. The visual design is Liquid Glass (section 4): the master spec's flat surfaces were reversed at the user's request, owner to confirm. If a change needs a new rule, add it here in the same change.

Sources: Apple Human Interface Guidelines, Apple's Liquid Glass material (WWDC25), apple.com layout habits, WCAG 2.2 AA, `motion-guide.md`.
Reference images (`ui-reference/`) and the Dribbble shot are inspiration for motion and polish only. Never copy their brand, copy, logos, badges, art, color scheme, dark hero, notch, card rhythm or section layouts.

## 0. How the agent works with this file

1. Read this file before any UI edit. Reuse tokens and components. Do not invent values.
2. No raw hex, px, ms or shadow values in components. Use the tokens in section 2.
3. Every new color pair needs a measured contrast ratio. Add it to section 2.3 if it is new.
4. Every interactive element gets all states from section 9 (default, hover, focus-visible, active, disabled, plus loading or selected where they apply).
5. Boxes follow section 4. Every glass surface gets the fallbacks from section 4.4.
6. Every animation gets a reduced-motion version (section 10).
7. Before finishing, run the checklist in section 14 and report any item you could not verify.
8. Keep the copy, heading order and URLs from `Scout website copy.md` unless the content owner agrees a change (see `Scout developer handoff.md`).
9. Never add claims, logos, certifications or figures that the handoff lists as unconfirmed.

## 1. Principles (Apple)

- **Clarity.** One primary action per view. Text is legible at every size. Icons are functional, plain and paired with a label unless they are universally understood.
- **Deference.** The interface steps back for the content. Chrome is quiet, content is the focus.
- **Depth.** Layers show hierarchy: content at the bottom, controls and navigation floating above it in glass.
- **Consistency.** Same control, same look, same behavior everywhere. Use system conventions (back, search, close, menu).
- **Direct, human copy.** Short sentences, sentence case, no jargon.
- **Accessibility is the default,** not a mode. Accessibility settings (reduced motion, transparency, contrast, text size) are honored everywhere.

## 2. Design tokens

All tokens are CSS custom properties on `:root`. Dark-surface tokens apply inside `.on-dark`.

### 2.1 Color

| Token | Value | Use |
| --- | --- | --- |
| `--canvas` | `#FAFAFB` | Page background |
| `--surface` | `#FBFBFB` | Cards, panels, inputs |
| `--surface-sunken` | `#E7E5EC` | Wells, table headers, solid glass fallback |
| `--ink` | `#14121F` | Primary text, dark buttons |
| `--ink-2` | `#4B4960` | Secondary text |
| `--ink-3` | `#5F5D73` | Tertiary text, captions. Lowest allowed text color |
| `--ink-3-glass` | `#504E64` | Tertiary text inside glass. Glass classes remap `--ink-3` to this automatically |
| `--accent-text-glass` | `#5E14D2` | Violet text inside glass. Glass classes remap `--accent-text` to this automatically |
| `--line` | `#DDDBE4` | Decorative dividers only (never the only boundary of a control) |
| `--line-strong` | `#85829A` | Control boundaries (inputs, outlined buttons) |
| `--line-strong-glass` | `#6E6B88` | Control boundaries on glass or on the aura (glass and outline buttons) |
| `--accent` | `#7629F7` | Violet. Primary fills, selected indicators, progress, borders that must be seen. Carries white text |
| `--accent-hover` | `#6516E0` | Accent hover and pressed |
| `--accent-tint` | `#EBE0FD` | Selected rows, soft pills, highlights. Carries `--ink` or `--accent-text` |
| `--lg-tint` | `--accent-tint` at 85% to 65% | Violet glass: highlight card, "Your work" Layers box |
| `--accent-text` | `#6A1FE0` | Violet text and icons on light surfaces |
| `--accent-on-dark` | `#A97BFF` | Violet text, icons and lines on dark surfaces |
| `--dark` | `#020112` | Hero |
| `--dark-raised` | `#100E26` | Dark cards |
| `--dark-banner` | `linear-gradient(#2D2C3D, #181728)` | Dark banner. Text on it is `--on-dark` and `--on-dark-2` only |
| `--on-dark` | `#F4F3FA` | Text on dark |
| `--on-dark-2` | `#B8B6CC` | Secondary text on dark |
| `--on-dark-3` | `#A09DB8` | Tertiary text on dark. Lowest allowed on dark |
| `--on-dark-line` | `#6E6B88` | Control borders on dark |
| `--success-bg` / `--success-text` | `#E3F3E8` / `#1B6B3A` | Positive status |
| `--warn-bg` / `--warn-text` | `#FFF3D1` / `#7A5200` | Warnings, watch-outs |
| `--crit-bg` / `--crit-text` | `#FDE6E3` / `#A8231B` | Critical, errors |
| `--info-bg` / `--info-text` | `#E4EEFA` / `#1F4E8C` | Informational |
| `--aura-1` / `--aura-2` / `--aura-3` | `#C9B2FF` / `#D7C8FF` / `#BFD0FF` | Soft light behind glass (page aura and local pools). `--aura-1` is the darkest color allowed behind glass |

Rules:
- Violet is the only brand color. Use it for the primary action, the selected state and key data. Do not scatter it. No orange, teal or other brand hues anywhere.
- Neutrals are cool and slightly violet-tinted (the values above). Do not mix in warm greys.
- Green, amber, red and blue appear only as status colors (below), never as decoration or labels. Eyebrow labels use `--accent-text`.
- Color never carries meaning alone. Pair status colors with an icon or a text label.
- Status text uses the `-text` token on the `-bg` token. Never put status text on `--canvas` unpaired.
- Reserve green and red for status, not decoration. Positive data may use `--success-text`.

### 2.2 Typography

- Fonts (self-hosted from `src/assets/fonts`, SIL Open Font License):
  - Display (`--font-display`): **Funnel Display**, weight 600, tight tracking. H1, H2, big numbers, feature taglines.
  - Text and UI (`--font`): **Geist**, weights 400 to 600. Body, buttons, nav, tables, forms.
  - Labels and data (`--font-mono`): **Geist** (no monospace; `--font-mono` points at `--font`). Sentence case, no tracking.
- Never use the system font or Inter as the visible face. Never add a fourth family.
- Sizes in `rem`, never `px`, so text follows browser settings. Base `1rem = 16px`.
- No body text under `0.875rem` (14px). No text under `0.75rem` (12px) anywhere, and 12px only for uppercase labels.

| Token | Size / line height | Weight | Letter spacing | Use |
| --- | --- | --- | --- | --- |
| `--t-display` | `clamp(2.6rem, 5.2vw, 4.75rem)` / 1 | 600 | -0.035em | Hero H1 (display font) |
| `--t-title-1` | `clamp(2rem, 3.8vw, 3.2rem)` / 1.04 | 600 | -0.03em | Section H2 (display font) |
| `--t-title-2` | `1.5rem` / 1.2 | 600 | -0.01em | Card and sub headings |
| `--t-title-3` | `1.25rem` / 1.3 | 600 | 0 | Small headings |
| `--t-body-lg` | `1.1875rem` / 1.5 | 400 | 0 | Hero and section intro |
| `--t-body` | `1rem` / 1.55 | 400 | 0 | Default text |
| `--t-callout` | `0.9375rem` / 1.5 | 400 | 0 | Dense UI text |
| `--t-caption` | `0.875rem` / 1.45 | 400 | 0 | Captions, meta |
| `--t-label` | `0.75rem` / 1.3 | 500 | 0.06em, uppercase | Eyebrow labels (mono font) |

- Medium weight (500–600) for headings, 400 for body. Never use weight 300 or lighter.
- Line length for paragraphs: 45–75 characters (`max-width: 65ch`).
- Headings go in order (H1, H2, H3) with no skipped levels. One H1 per page.
- Left-align body text and section heads (editorial split: label and title left, intro right). Center only the closing call to action.
- Support text zoom to 200% and reflow at 400% with no horizontal scroll (tables scroll inside their own wrapper).

### 2.3 Verified contrast (WCAG 2.2 AA)

| Pair | Ratio | Required |
| --- | --- | --- |
| `--ink` on `--canvas` | 16.6 | 4.5 |
| `--ink-2` on `--canvas` | 7.8 | 4.5 |
| `--ink-3` on `--canvas` | 5.7 | 4.5 |
| `--ink-3` on `--surface` | 6.2 | 4.5 |
| `--ink-2` on `--surface-sunken` | 7.0 | 4.5 |
| white on `--accent` | 6.1 | 4.5 |
| white on `--accent-hover` | 7.7 | 4.5 |
| `--accent-text` on `--canvas` | 6.5 | 4.5 |
| `--accent-text` on `--surface` | 7.0 | 4.5 |
| `--accent-text` on `--accent-tint` | 5.8 | 4.5 |
| `--ink` on `--accent-tint` | 14.6 | 4.5 |
| `--accent` on `--surface` (borders, bars, indicators) | 5.9 | 3 (non-text) |
| `--accent` on `--canvas` (borders, bars, indicators) | 5.5 | 3 (non-text) |
| `--accent` on `--surface-sunken` | 4.9 | 3 (non-text) |
| `--line-strong` on `--canvas` | 3.3 | 3 (non-text) |
| `--line-strong` on `--surface` | 3.6 | 3 (non-text) |
| `--on-dark` on `--dark` | 18.8 | 4.5 |
| `--on-dark-2` on `--dark` | 10.4 | 4.5 |
| `--on-dark-2` on `--dark-raised` | 9.5 | 4.5 |
| `--on-dark-3` on `--dark-raised` | 7.2 | 4.5 |
| `--accent-on-dark` on `--dark` | 6.9 | 4.5 |
| `--accent-on-dark` on `--dark-raised` | 6.3 | 4.5 |
| `--on-dark-line` on `--dark` | 4.1 | 3 (non-text) |
| `--on-dark-line` on `--dark-raised` | 3.7 | 3 (non-text) |
| `--success-text` on `--success-bg` | 5.7 | 4.5 |
| `--warn-text` on `--warn-bg` | 6.3 | 4.5 |
| `--crit-text` on `--crit-bg` | 6.0 | 4.5 |
| `--info-text` on `--info-bg` | 7.1 | 4.5 |
| `--ink-3-glass` on `.lg` (26% white) over `--aura-1`, no brightness boost (worst case) | 5.1 | 4.5 |
| `--accent-text-glass` on `.lg` (26% white) over `--aura-1` (worst case) | 5.3 | 4.5 |
| `--ink-2` on `.lg` (26% white) over `--aura-1` (worst case) | 5.5 | 4.5 |
| `--ink-2` on `.lg-clear` (10% white) over `--aura-1` (worst case) | 4.9 | 4.5 |
| `--ink-3-glass` on `.lg-thick` (60% white) over `--aura-1` (worst case) | 6.3 | 4.5 |
| `--line-strong-glass` on `.lg` (26% white) over `--aura-1` (worst case) | 3.2 | 3 (non-text) |
| `--line-strong-glass` on `--canvas` | 4.9 | 3 (non-text) |
| `--ink-2` on Layers inner box (62% white) over `.lg` over `--aura-1` | 7.4 | 4.5 |
| `--accent-text-glass` on `--lg-tint` (65%) over `.lg` over `--aura-1` | 6.2 | 4.5 |
| `--ink` on `--lg-tint` (65%) over `.lg` over `--aura-1` | 13.6 | 4.5 |
| `--ink-2` on chips (85% white) over `.lg` over `--aura-1` | 8.1 | 4.5 |
| `--ink-2` on Daily Brief chips (70% white) over `.lg-thick` over `--aura-1` | 8.1 | 4.5 |
| Focus ring `--ink` on `--canvas` | 16.6 | 3 (non-text) |
| Focus ring `--on-dark` on `--dark` | 18.8 | 3 (non-text) |

Do not use: `--accent` as small text on dark surfaces (use `--accent-on-dark`), `--accent-text` on dark surfaces, `--line` as the only control boundary, white text on `--accent-tint`.

### 2.4 Spacing, radius, elevation

- Spacing scale (8pt grid): `--s-1: 4px`, `--s-2: 8px`, `--s-3: 12px`, `--s-4: 16px`, `--s-5: 24px`, `--s-6: 32px`, `--s-7: 48px`, `--s-8: 64px`, `--s-9: 96px`, `--s-10: 128px`.
- Section padding: `--s-9` vertical on desktop, `--s-7` on mobile. Content max width `1120px`, text max width `720px`.
- Concentric corners: an inner radius equals the outer radius minus the padding between them.
- Radii: `--r-sm: 8px` (chips, small inputs), `--r-md: 12px` (buttons that are not pills, inputs), `--r-lg: 20px` (cards), `--r-xl: 28px` (large panels, glass nav), `--r-pill: 999px` (pills, tabs, primary buttons).
- Shadows are soft and low: `--sh-1: 0 1px 2px rgb(20 18 31 / 6%)`, `--sh-2: 0 6px 20px rgb(20 18 31 / 8%)`, `--sh-3: 0 18px 48px rgb(20 18 31 / 12%)`. Never darker or tighter than these.

## 3. Layout

- Mobile first. Breakpoints: `640px`, `820px`, `1120px`. Use CSS grid and flex, no fixed widths.
- Pages run light from top to bottom on the aura. Rhythm comes from alternating full-width glass panels, card rows and drawn visuals, not from dark bands.
- Sections are centered with generous white space. Group related things closer than unrelated things (proximity before borders).
- Cards in a row share one height and one top edge. Three cards on desktop, one column under `820px`.
- Respect safe areas: `padding-inline: max(var(--s-5), env(safe-area-inset-left))`.
- Never place essential content or controls under the fixed nav. Use `scroll-padding-top` equal to the nav height.

## 4. Liquid Glass
> **Design reversal (owner to confirm).** The master spec of 29 December 2026 replaced Liquid Glass with flat surfaces. At the user's request ("bring back the liquid glass effect"), Liquid Glass is the current design again, applied to the newer components too (hero Daily Brief card, Layers boxes, demo steps card). Copy, structure, labels, radii and launch rules from the master spec stay as they are. Until the owner confirms, treat this section as the rule and do not flatten surfaces.


Based on Apple's Human Interface Guidelines (Materials), "Adopting Liquid Glass" and "Meet Liquid Glass" (WWDC25). Apple's points, applied here:
- Liquid Glass is a functional layer for controls and navigation that floats above content, and content should "peek through" it.
- The regular variant blurs and adjusts the luminosity of what is behind it so text stays legible. Use it for anything with a lot of text.
- The clear variant is highly translucent and only for elements over visually rich backgrounds.
- Thicker materials give better contrast for text. Thinner ones keep context visible.
- Use scroll edge effects where content scrolls under bars. Controls come to life when touched. Do not stack glass on glass.
- Honor reduced transparency and increased contrast.

Every box on the site uses glass (owner decision), in two tiers:
- **Functional layer:** nav, menus, mobile sheet and glass buttons. These get the full Liquid Glass treatment, including edge lensing.
- **Content layer:** cards, metrics, tables, panels, the hero Daily Brief card (`.say.lg-thick`), the Layers boxes and list, FAQ, the demo steps card, the closing slab and footer. These use the same glass without lensing, so content stays calm.

Glass only reads as glass with color behind it, so every page has the aura (`.aura`, five blurred violet and blue fields fixed behind the page) and sections may add `.pool` light.

### 4.1 Variants

| Class | Fill (white) | Backdrop | Use |
| --- | --- | --- | --- |
| `.lg-clear` | 16% to 10% | blur 10px, saturate 160% | Small chips over visuals. Text `--ink` or `--ink-2` only |
| `.lg` (regular) | 34% to 26% | blur 20px, saturate 160%, brightness 1.02 | Default for every box and the nav |
| `.lg-thick` | 72% to 60% | blur 30px, saturate 160%, brightness 1.04 | Menus, mobile sheet, form card, hero Daily Brief card, source fragments, CTA steps |

Every glass box has these parts:
- **Light:** the glass is lit from the top-left (`--lg-rim`). It has a bright 1.5px specular edge top-left, a fainter one bottom-right, a 22px glow just inside the rim where a glass edge bends light, and a 0.5px dark hairline so the shape holds on pale backgrounds.
- **Specular rim** (`::before`): a gradient border, bright at the top-left corner and again near the bottom-right.
- **Pointer sheen:** interactive cards add `data-sheen`, so a soft light follows the pointer (fine pointers only).
- **Press light:** `.btn--secondary` brightens under the finger or pointer while pressed.
- **Violet glass** (`--lg-tint`, 85% to 65% `--accent-tint`): the highlight card and the "Your work" Layers box.
- **Translucent fills inside glass:** chips, scope pills, the Daily Brief source chips and the inner Layers boxes use 62–85% white with `--lg-rim` and no `backdrop-filter`, so glass is never stacked on glass.

### 4.2 Functional layer extras

- **Edge lensing** (`initGlass` in `main.js`): for `.nav__glass`, `.menu`, `.sheet` and `.btn--secondary`, an SVG displacement map is generated for each element's size and radius and placed in `backdrop-filter` (blur, then bend). The backdrop bends inward along a band about 36% of the element's height (8–22px) at the rim, like the edge of real glass. It runs in Chromium only. Safari and Firefox keep the plain glass, which looks complete on its own. It is skipped under reduced transparency and increased contrast. Maps rebuild on resize (ResizeObserver).
- **The nav glass is a separate layer** (`.nav__glass` inside `.nav`). A `backdrop-filter` on the nav itself would stop the dropdown menus inside it from blurring the page.
- **Scroll edge effect:** once the page scrolls, a band behind the nav fades content to `--canvas` and blurs it lightly (`.site-header::before`, `.is-scrolled`). Under reduced transparency the band is solid `--canvas`.

### 4.3 Rules

- Keep glass clear. Do not make it more opaque to fix legibility. Glass classes remap `--ink-3` and `--accent-text` to darker glass variants, measured in 2.3 at the worst case (26% white over `--aura-1` with no brightness boost).
- Text on glass uses `--ink`, `--ink-2`, `--ink-3` or `--accent-text` only (remapped automatically). On `.lg-clear`, only `--ink` and `--ink-2`.
- Never place anything darker than `--aura-1` behind glass that holds text. Product illustrations and dark fills are opaque and are not glass.
- Glass on glass is allowed only for small chips inside a panel. Never nest two text-holding glass panels, and never put `backdrop-filter` on an element that contains other glass (use a separate glass layer, like `.nav__glass`).
- Inputs inside glass stay solid `--surface` with a `--line-strong` border.
- Dark surfaces are used only inside illustrations and the Scout node in diagrams. Pages have no dark hero or dark banners.
- Never animate blur radius or the lens map.

### 4.4 Required fallbacks

Already in `scout.css` for every glass class, including lensed elements:
- No `backdrop-filter` support: solid `--surface`.
- `prefers-reduced-transparency: reduce`: solid `--surface`, no aura, pools or lensing. The scroll edge band is solid.
- `prefers-contrast: more`: solid `--surface`, `--ink` border, no rim, sheen, aura, pools, lensing or scroll edge band.
- `forced-colors: active`: no blur, rim, sheen, aura or pools; borders use `CanvasText`, focus rings `Highlight`.
- `prefers-reduced-motion: reduce`: glass keeps its look, but the pointer sheen and press light are off.
- Check them with `python3 tools/cdp.py shot URL out.png --media prefers-reduced-transparency=reduce` (or `prefers-contrast=more`).

## 5. Buttons

All buttons: minimum `44px` height and `44px` width, `--t-callout` size, weight 600, label in sentence case, pill corners (`--r-pill`), `padding-inline: 20px`. The master spec's 8px corners were reversed at the user's request (owner to confirm). Nav links, the nav capsule and illustration buttons (`.m-btn`, `.m-composer`) are pills too. Label is a verb phrase ("Book a demo").

| Variant | Look | Use |
| --- | --- | --- |
| Primary | `--accent` fill with a soft top highlight and violet glow, white text, hover `--accent-hover` | One per view: "Book a demo" |
| Dark | `--ink` fill, `--canvas` text | Product UI primary ("Start with the top one") when the page already shows a violet element |
| Secondary (glass) | `.lg` regular glass with rim, press light and edge lensing, `--ink` text, `--line-strong-glass` border | Alongside a primary |
| Outline | Transparent, 1px `--line-strong-glass` border | Low emphasis |
| Quiet text | No border, `--accent-text` text, underline on hover | Inline "Read more" links |
| Destructive | `--crit-bg` fill, `--crit-text` text | Delete, remove |


Rules:
- At most one Primary per viewport. Two side by side: Primary and Secondary, in that order.
- Icon-only buttons need `aria-label` and a `44px` hit area even when the icon is smaller. Use a tooltip on hover and focus.
- Disabled buttons use `aria-disabled="true"` and `--surface-sunken` with `--ink-3` text. Say why in nearby text when it is not obvious.
- Loading: replace the label with a spinner of the same width, set `aria-busy="true"`, keep the button focusable. Under reduced motion the spinner becomes the text "Working".
- Buttons never wrap onto two lines. Shorten the label.
- Links navigate, buttons act. Use `<a>` for navigation and `<button>` for actions.

## 6. Bars and navigation

### 6.1 Site nav (floating glass bar)

- `.lg` capsule (`--r-pill`), centered, `12px` from the top, max width `1180px`. Sticks on scroll.
- Left: logo link to home. The mark is Scout as a violet line drawing of a beagle head (`--accent` outline of the head and floppy ears, with only the eyes and nose filled, and a small smile; no colour fills), next to the "Scout" wordmark. It replaced the previous pink and violet chevron mark at the user's request (owner to confirm; the old file is `src/brand/logo-chevron-previous.svg`). The source is `src/brand/logo-source.svg`; `python3 tools/make_icons.py` renders the header and footer mark, favicon, app icons and the social preview image from it. Center: top-level links. Right: "Book a demo" (Primary) and one secondary link.
- Items `44px` tall, `--t-callout`, weight 500. Current page (or its section) has `aria-current="page"` and a violet tint pill with `--accent-text`.
- Dropdowns are `<button aria-expanded aria-controls>` with an `.lg-thick` panel. Close on Escape (focus returns to the trigger), outside click and when focus leaves. Arrow keys move through items.
- Under `820px` the nav collapses into one "Menu" button that opens an `.lg-thick` sheet. Focus is trapped inside while open and returns on close.
- Include a "Skip to main content" link as the first focusable element. It appears on focus.
- The nav is always the light glass. There is no dark hero.

### 6.2 Product sidebar (app UI)

- Width `256px` desktop, collapsible. Solid `--surface-sunken`, not glass, because it holds long lists. An `.lg` header strip may sit at its top.
- Groups have `--t-label` headings. Items are `44px` tall with an icon (20px) and label.
- Selected item: `--accent-tint` fill with `--ink` text and a `3px` `--accent` bar at the leading edge. Hover: `--surface` at 60%.
- Count badges use the pill style in 7.1. Counts are read as part of the label ("Needs your action, 1").
- Wrap in `<nav aria-label="Primary">`. Chat history is a separate `<nav aria-label="Recent chats">`.

### 6.3 Tabs and segmented controls

- Use the ARIA tabs pattern: `role="tablist"`, `role="tab"`, `aria-selected`, `role="tabpanel"`, roving `tabindex`, Left and Right arrows move, Home and End jump.
- Container is an `.lg` panel with `6px` padding. The active tab is a `--surface` capsule that slides under the label (`300ms`, standard ease). Active label is `--ink`, weight 600. Inactive labels are `--ink-2`.
- The active indicator moves with the active label color together. Do not leave the first tab styled as active.
- Each tab is at least `44px` tall. Labels never truncate. If they do not fit, switch to a scrollable row with visible edges.
- Panel content changes announce through the panel's `aria-labelledby`, not a live region.

### 6.4 Toolbars, filters and list headers

- Toolbar is an `.lg` bar, `48px` tall, with a `role="toolbar"` and an `aria-label`. Group related buttons, separate groups with a `1px` `--line` divider.
- Filter chips use the pill style (7.1) with `aria-pressed`.
- Sticky list headers use a solid `--canvas` background, not glass, because text scrolls beneath them.

### 6.5 Progress, meters and charts

- Progress bar: `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a text label. Track `--surface-sunken`, fill `--accent`. Height `8px`, `--r-pill`.
- A bar shows its value as text too ("0 of 17 done"). Never only by color or length.
- Charts: every chart has a visible title, a text summary, and a data table or `aria-describedby` description. Use patterns or direct labels in addition to color. Series colors must differ in lightness, not hue alone.
- Positive data may use `--success-text`. Negative uses `--crit-text`. Both come with `+` or `-` signs.

## 7. Components

### 7.1 Pills, badges and tags

- Height `24px` minimum, `--r-pill`, `--t-caption` weight 600, padding `0 10px`.
- Status pills use the `-bg` and `-text` tokens (section 2.1) plus a leading icon or text word. Examples: "New" (info), "No prep yet" (warn), "Critical" (crit), "Done" (success).
- Source tags (for example "CRM") use `--surface-sunken` with `--ink-2` text.
- Count badges use `--accent-tint` with `--accent-text`, minimum `20px` wide.
- Pills that act as buttons grow to a `44px` hit area using padding or a pseudo-element, even when the visual stays small.

### 7.2 Cards

- Cards are `.lg` glass, `--r-lg`, `24px` padding. Top row: a mono index (`01`). No decorative icons and no filled icon tiles. Keep padding tight so cards never look empty.
- Then the H3 (`1.25rem`, Geist 600) and text in `--ink-2`. One link at the bottom at most.
- Role cards (`.card--role`) use the display font for the title.
- An entire card is clickable only if it contains one link. Use a stretched pseudo-element on that link and `data-sheen` for the pointer light.
- Highlight card (one per page at most): violet-tinted glass (`.card--highlight`).
- Alerts and notices: `-bg` fill, `-text` text, a leading icon, `--r-md`. Not glass.

### 7.3 Forms and inputs

- Input height `48px`, `--r-md`, `1px` `--line-strong` border, `--surface` fill, `--t-body` text (at least 16px so iOS does not zoom).
- Every input has a visible `<label>` above it. Placeholders are examples, never labels.
- Required fields are marked with text ("required"), not only an asterisk. Help text sits below, linked with `aria-describedby`.
- Errors: `--crit-text` message with an icon below the field, border changes to `--crit-text` at 2px, `aria-invalid="true"`, and the message is linked with `aria-describedby`. On submit, move focus to a summary of errors with links to each field.
- Use correct `type` and `autocomplete` (`email`, `organization`, `name`). Do not block paste.
- Search fields: `.lg` capsule, magnifier icon, clear button, `role="search"` on the form.
- Consent checkbox has a `44px` hit area and a real label with a link to the policy.
- Confirmation state is a `role="status"` message plus a focus move to the message heading.
- Spam protection must not rely on image puzzles. Use a honeypot and server-side checks, or an accessible challenge.

### 7.4 Tables

- Use real `<table>` with `<caption>` (can be visually hidden), `<th scope="col">`, and `<th scope="row">` where the first column is a label.
- The table sits in an `.lg` wrapper (`.table-wrap.lg`) inside `.table-glass`, which places two `.pool` light pools behind it so the glass has color to refract. The shared `table()` component builds this for every table; do not hand-build tables.
- Header cells use the mono label style on a frosted header band. Rows have `1px` white hairline separators and lighten on hover, with a `3px` `--accent` inset on the first cell. Chips inside cells are `.lg-clear` glass (the one allowed glass-on-glass case).
- Under reduced transparency or increased contrast the wrapper drops to solid `--surface` with no pools, like every glass class.
- List-like cells (comma-separated items) render as chips with visually hidden commas, so screen readers still hear a list.
- On phones (under `640px`), tables of two or three columns fit the screen: no minimum width, tighter cells, header labels and chips wrap, and the arrow in the outcome column sits on its own line. Tables of four or more columns keep a `560px` minimum and scroll inside their wrapper. `table()` adds a `cols-N` class for this.
- Wrap in `overflow-x: auto` with `tabindex="0"`, `role="region"` and an `aria-label` so keyboard users can scroll it.
- Comparison tables mark Scout's column with a text label ("Scout"), not only color.

### 7.5 Lists, rows and drag handles

- Row (for example a Daily Brief item): `--surface` card, `--r-lg`, `16px` padding. Title `--t-title-3`, meta `--t-caption` in `--ink-2`, pills on the first line.
- Row actions (like, comment, save, mute) are icon buttons with `aria-label` and tooltips, grouped in a `role="group"`.
- Drag and drop always has a keyboard alternative: a "Move to…" menu on the row. Announce moves in a polite live region.
- Expand and collapse uses `<details>` or `aria-expanded`. The "Tell me more" control is a button.

### 7.6 Menus, popovers, tooltips and sheets

- Glass-3, `--r-lg`, `--sh-3`, `8px` padding. Items `44px` tall.
- Esc closes, focus returns to the trigger. Tab order stays logical. Modal sheets trap focus and set the background `inert`.
- Tooltips show on hover and focus, remain while hovered, dismiss with Esc, and are never the only place a label exists.

### 7.7 Icons and images

- Icons are SVG, `20px` or `24px`, `1.5px` stroke, rounded caps, `currentColor`. One icon family.
- Icons are functional only (arrow, check, alert, plus, menu, close, chevron). No decorative icons on cards, steps, fragments, chips or diagrams. Use mono numbers (`01`, `02`) or type labels instead.
- Decorative icons have `aria-hidden="true"`. Meaningful icons have a text label or `aria-label`.
- Informative images and screenshots get alt text describing what they show. Complex product visuals get a caption and a text alternative for the data inside them. Decorative images use `alt=""`.
- Product UI shown on marketing pages is built as HTML where it holds data, so text zooms and screen readers read it, or it is `aria-hidden` with an adjacent text description.
- Use `width`, `height` and `aspect-ratio` on every image to avoid layout shift. Serve AVIF or WebP with a fallback. Lazy-load below the fold.
- Never place text inside raster images.

## 8. Page patterns

### 8.1 Hero

- Light, on the aura. Left: optional breadcrumbs, mono eyebrow, display H1, intro in `--ink-2`, Primary and Secondary buttons.
- Right (when the page has one): a visual that shows the page's point. Home: the fetch scene (10.1). Five system cards, named by kind (service management, CRM, calendar, email, call monitoring), float in a rainbow arc above Scout's head. Scout walks straight from card to card, looks up at each one and taps it with a paw while a chip floats off it and drops into the Daily Brief card, a wide, low card along the bottom of the stage. The brief then names the customer to answer first and shows "Draft reply ready for your approval". The scene shows the headline and intro happening, so it is the product's positioning in one animation. Knowledge graph: round 3D Liquid Glass orbs (a clear iridescent shell with a white rim over a tinted body and a glowing core; people show initials; the deal is a larger violet orb with orbit rings; the playbook rule is dark) with a frosted label pill (type and value) below each orb, always facing the viewer. Orbs are joined by tubes of light that start at the orb surface, with a brighter deal → rule → approver path. Lines never run through a label. Security and AI leaders: the "Your cloud" illustration (`mocks.cloud`): a dashed, violet-tinted boundary (not glass) holding four source cards, lines into the violet Scout agents node, a two-way link to the model service, an approval row and an audit log. Revenue leaders: the team pipeline illustration (`mocks.pipeline`): seller time bar, deals that need attention with status pills that change as sellers act, and CRM update counts. Revenue enablement: the playbook illustration (`mocks.enablement`): three numbered playbook rules on the left light up one by one and appear, with the same number, as a question, a watch-out and suggested content in Maya's Meeting Prep for the Meridian check-in. All three are `.m--card` illustrations in a `figure`, so they follow 10.2.
- No notch, no dark panel, no dot grid.

### 8.2 Section head

- Mono eyebrow (optional) and display H2 on the left. Intro on the right in `--ink-2` when there is one (`.head--split`). Stacks on small screens.

### 8.3 Show, don't list

Every claim that can be drawn is drawn. Current patterns:
- **Assemble** (Home): source fragments (email, calendar, CRM, call, service, playbook) in glass float around the Daily Brief window and fly into it as you scroll.
- **Metrics**: each result has its own drawing. 80% is a 200-dot grid with 160 lit, about 3 hours is a before and after bar with the hours returned, 30% is a rising line. The number text is always in the DOM.
- **Knowledge graph story** (Home): three statements on the left, an SVG graph on the right that shows how the graph works, one step per statement. Graph nodes are always round Liquid Glass orbs (translucent gradient fill, white rim, top specular highlight, initials for people, type and value below), never rectangles. Relationship labels are frosted pills. The question is a dark glass capsule and the answer a violet one. The card is at most 540px wide and 560px tall so it never fills the screen. Step 1 plays as soon as the diagram is on screen. After that, the active step is the statement crossing the middle of the viewport, so the highlighted statement and the diagram always match. 1: typed entities appear with named relationships ("owns", "works at", "governed by") and pulses flow into the deal. 2: other nodes dim, a question appears ("Can I offer 12% off?"), a pulse walks deal → playbook rule → approver, and the answer pill appears. 3: a "Your cloud · owned by you" boundary draws around everything.
- **Definition**: term on the left, the definition set large on the right.
- **Statement** (Why now, ownership, mission): heading and text left, and on the right an optional list of short claims (`.steps-mini`). Each claim is a translucent white box (72% white, `--lg-rim`, `--r-lg`, no blur, so glass is never nested) with one line of `--ink` text and no number or icon, because the claims are not a sequence. Under reduced transparency or increased contrast the boxes are solid `--canvas`.
- **Flow**: numbered glass steps on a track that fills as it enters.
- **Layers**: three boxes nested head-on, never tilted or stacked in 3D. Company guardrails is the outer `.lg` glass box, your team's playbook a translucent white box (62%, rim light, no blur) inside it, and your work the violet glass box (`--lg-tint`) with a `1px` `--accent` border at the centre. Under reduced transparency or increased contrast the inner boxes become `--canvas` and `--accent-tint`. Radii step down `--r-lg`, `--r-md`, `--r-sm`. Each box shows its name, a sentence-case scope pill (Everyone, Your team, Only you) and chips (85% white with rim light, `--ink-2`). A line below says every suggestion respects all three. The list beside it is `.lg` glass cards (title and text, no number column). Boxes open from the outside in, then light from your work outward with an `--accent` border. Hovering a row lights its box.
- Case-study numbers keep the "early results" label. The owner removed the visible "Draft: confirm these early results…" note from the case study page; confirming the results with the client before launch is still a handoff task, not page copy.

### 8.4 Closing call to action

- One large `.lg` slab with a light pool, in two columns on desktop. Left: the static Scout mascot, a "Next step" eyebrow, the H2 and the buttons. Right: a "What happens next" list of three numbered `.lg-thick` steps. Stacks under `900px`.

### 8.5 Product UI frames

Product screens (Daily Brief, Meeting Prep, Inbox Assistant, Scorecard, Review, Compliance) follow the same tokens.
- Canvas `--canvas`, sidebar `--surface-sunken`, content cards `--surface`. Product frames are opaque, not glass. The small `.m--card` hero illustrations sit on a glass panel (blur 20px) with opaque `.m-card` content inside.
- Page header: `--t-title-1` title, `--t-caption` date or context, tool buttons on the right.
- Daily Brief summary: greeting label, count headline, four stat tiles (Need action, New since last time, Carried over, Parked) with `--accent-tint`, `--surface-sunken`, `--warn-bg` and `--surface` fills (violet tint for the item that needs action), each labelled in text.
- Warning banner (for example a failed integration) uses `--warn-bg` and `--warn-text` with an icon and a retry action.
- Meeting Prep and Inbox use a three-pane layout on desktop (list, list, detail), collapsing to one pane with a back button under `820px`.
- Inbox Assistant: mail column (Inbox header with count, search, Unread and Last 7 days chips, rows grouped by day) and an assistant pane (title and "About" line, the opened email as a card with attachment and reply actions, a draft card with the playbook and promise pills, a deal context card, composer). Row text sits in `minmax(0, 1fr)` columns with ellipsis so nothing is cropped.
- Chat composer is a glass capsule fixed to the bottom of its pane, with a labelled text area and a `44px` send button.
- Dark mode in product UI swaps tokens only. It never changes layout.
- Product frames are full, never half empty. Daily Brief shows the need-action items plus the next groups (Things worth knowing, Risk and movement) and a Today agenda under the filters; lists that run past the frame fade out at the bottom. Meeting Prep shows the week's meetings through Friday, a prep status, and below the coach brief an open deal, recent activity and suggested content.

### 8.6 Footer

- `.lg` glass, columns of links with mono column headings. Company legal name, contact email, privacy, terms and cookie links are required (see handoff). Links `44px` tall.

## 9. States

| State | Rule |
| --- | --- |
| Default | Token styles only |
| Hover | Brighten 6% or darken fill one step. Never the only cue for anything |
| Focus-visible | `outline: 3px solid var(--focus); outline-offset: 2px`. `--focus` is `--ink` on light surfaces and `--on-dark` on dark surfaces, so the ring stays visible next to violet fills. Never `outline: none` without a replacement |
| Active (pressed) | Scale `0.98`, `120ms` |
| Selected | `--accent-tint` fill, `aria-selected` or `aria-pressed` or `aria-current` |
| Disabled | `aria-disabled`, `--surface-sunken` with `--ink-3` text, `cursor: not-allowed` |
| Loading | `aria-busy`, spinner or skeleton, reserve space to avoid layout shift |
| Error | See 7.3 |
| Empty | Short sentence and one action. Example: "No meetings today. Refresh calendar" |

Touch and pointer: targets are at least `44 × 44px` with `8px` between neighbors. Hover-only behavior always has a focus and tap equivalent.

## 10. Motion

Follows `motion-guide.md`, filtered through these rules.

- Easing: default `cubic-bezier(0.22, 1, 0.36, 1)`. Durations: micro `120ms`, control `200–300ms`, section `500–800ms`. Nothing over `800ms` except chart draws (`2s`).
- Animate `transform` and `opacity` only (SVG stroke offsets are the exception). Never animate layout properties or `backdrop-filter` blur radius.
- All content is visible without JavaScript and before animation starts. JS adds a `.js` class, then hides elements for reveal. If a trigger does not fire within `2s` of the element being on screen, show it.
- Triggers play once at about 20% in view.
- Headline word reveal: put the full headline in `aria-label` on the heading, mark the split spans `aria-hidden="true"`, or use a visually hidden copy. Do not break words across elements for screen readers.
- Line masks for the word reveal extend `0.18em` below the line (`padding-bottom`, with a matching negative `margin-bottom`) so descenders (g, y, p) are never clipped. Any new `overflow: hidden` around text must leave room for descenders the same way.
- Count-up numbers: the final value sits in the DOM. Animation is on an `aria-hidden` copy.
- Loops (glow pulse, background video): maximum `5s` of continuous motion, or provide a visible Pause control (WCAG 2.2.2). Pause when the tab is hidden.
- Illustration scenes (Daily Brief, Meeting Prep, Inbox and the other mocks) play a scripted timeline under `5s` when they enter view, then rest. They replay only when they re-enter view.
- Smooth scroll uses Lenis (vendored, driven by the GSAP ticker) only. No other smooth-scroll library, no parallax, no scroll-jacking. The one exception is the demo page's six steps (one gesture = one step, see 10.2). Lenis is off under reduced motion, stops while the mobile sheet is open, and anchor links still land below the nav.
- No flashing more than three times per second.
- `prefers-reduced-motion: reduce`: no reveal transforms, no loops, no count-ups, no sliding indicators. State changes become instant or a `150ms` opacity fade. Everything is visible at once.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### 10.1 3D (three.js) and the Scout mascot
- Scout, the mascot, is an original, friendly tricolour beagle puppy with chibi proportions: a big round head on a sturdy body on four legs (master spec 29 December 2026, Part 5). It is soft, matte 3D, like a sculpted toy: neither photorealistic nor clip art. No glass on the dog: clear materials wash out on the near-white canvas.
  - Colours are warm and saturated so Scout never looks pale on the near-white site: caramel `#D48A45`, deep caramel `#B46A2C` (top of the head), a dark saddle `#4A332A` over the back, white `#FFF8EF` (blaze, muzzle, bib, belly, legs, tail tip) and ear brown `#A95E2A`, with a brand violet collar and a white Scout chevron tag. The values live in `DOG_COLORS` in `src/assets/js/dog.js` and in `build/mascot.py`.
  - The face is calm and friendly, like a good chief of staff: large glossy eyes with two highlights, a closed smile (a soft ω under the nose), and a soft blush. No open mouth, tongue or eyebrows.
  - No slapstick, costumes or speech bubbles.
  - It appears in the Home hero (3D) and in every closing call to action (static SVG face).
- **The fetch scene (Home hero).** It tells the headline in one calm pass:
  1. Five system cards float on a circular arc around the back of the stage, higher in the middle like a rainbow, each turned partly toward the visitor and partly toward the centre. Their lower edge stays above Scout's head, so Scout never walks or reaches through one, and they never overlap or collide. Each has a soft floor shadow. On the first round they fade in and rise into place one after another. They are named by kind so the hero stays vendor-agnostic: Service management, CRM, Calendar, Email, Call monitoring. They share one size and the same gentle float. They are drawn like the site's cards: white, `1px` `--line` border, a violet sentence-case label and the value from the story canon (10.2). Label and value share one text size on every card and wrap onto a second line rather than shrink or crop.
  2. Scout trots in from the right and leaves faint violet paw prints that fade.
  3. Scout visits the cards in one direction, right to left, and walks straight to each one (no detours). It stops beside the card, on the side toward the centre of the stage (left of the right-hand and middle cards, right of the left-hand cards), with its body turned three-quarters toward the visitor. It looks up at the card with interest and reaches up with the front paw on the card's side to tap it. The leg moves in a soft arc: the shoulder leads, the elbow folds as the paw comes up and opens as it reaches, and Scout's weight shifts back onto its hind legs and away from the raised paw, with the other front leg bracing. The card floats down and toward the paw, and the paw taps its front face a little above the lower edge. A contact stop keeps the card's plane behind the whole paw (its middle and its toe tip, each with a margin), so the paw keeps its full round volume and never cuts into the card; the tap presses the card back a touch. As the paw makes contact, Scout's head turns part of the way to the point of contact (never so far that its face leaves the visitor) and its eyes look right at it. Then the card's border turns `--accent` with a soft violet glow, it gives a little under the tap and settles back with a gentle elastic bounce, then floats back up into the arc as the paw comes down. Scout's face stays visible to the camera the whole time: its body never turns past side-on, so it turns through facing the visitor, never away, and it never shows its back. Scout never picks up or carries a card, and the cards never leave the arc. No particles.
  4. Once Scout has drawn back and turned toward the next card, a chip with the system's name floats out from just below the middle of the card and drops straight down behind the brief's top edge, as if into the box, and that source's chip appears in the brief (on later rounds it lights once). The falling chip lives in a layer under the canvas (`.stage__drops`), so it always passes behind Scout and never over it. It never starts behind a card or behind Scout's head. Each card takes about 1.5 s plus the walk, so one thing happens at a time.
  5. After the last card, Scout trots to its rest spot in the centre of the stage, turns to face the visitor and sits, looking a little down toward the brief, wagging, while its cheeks rise into a smile. After about 4.5 s it stands up and goes back to the cards for the next round.
  6. The brief swaps its loading skeletons for the content: a "Needs your action" pill and the answer ("Reply to Meridian Logistics first…") on the left, the 10:00 Meridian check-in and Thursday 2:00 pricing follow-up on the right, the source chips along the bottom and the "Draft reply ready for your approval" pill in the header. Everything in it comes from the story canon (10.2).
- The Daily Brief card is real HTML (`.say`), so its text zooms and is read by screen readers. It is complete without JS, without WebGL, under reduced motion, and 3s after load if the scene never starts. On desktop it is a wide, low card along the bottom of the stage, spanning the arc of system cards (3% in from each side, full width when the stage is under 600px), about 190px tall, in two columns. The hero stage may reach past its column on the right but never past the viewport edge. Rows never truncate. Under `640px` it sits below the scene, in one column, and the camera moves in so the arc of cards and Scout fill the width of the 4:3 stage (`fit` in `scene.js`, used whenever the stage is wider than it is tall).
- The scene starts when the hero is in view and loops: after the first round fills the brief, Scout sits facing the visitor for about 4.5 s, stands, then makes the round again (the timeline seeks back to the start of the second round, so there is no jump). On later rounds the brief stays complete and each chip lights once (`.is-ping`) as its fact lands. There is no Replay button and no visible Pause button (owner request). The `.stage__ctl` button ("Pause" / "Play") stays in the tab order and appears at the bottom left when it gets keyboard focus, so keyboard and screen reader users can stop the loop. Known gap: pointer and touch users have no way to stop it, which falls short of WCAG 2.2.2 (motion over 5 s); owner to confirm. The scene pauses off screen and in a hidden tab, and continues when it comes back.
- GSAP drives the script (a paused `gsap.timeline` animating Scout's position, look-up and the fact tabs). The frame loop turns that into a walk: heading follows the direction of travel, a trot gait with diagonal leg pairs, a body bob, ears and the tag on springs, and a tail wag. Keep the timeline the single source of the choreography. Smoothness: every pose value the timeline drives (reach, sit, look up, look, curiosity, idle) is followed by a damped copy in the frame loop, the gait amplitude is damped, and the heading blends from the look direction to the travel direction as speed rises. Nothing in the dog's motion may start, stop or turn in a single frame.
- How the body is made (`src/assets/js/dog.js`): one seamless mesh, never a set of separate spheres. Rounded volumes (head, cheeks, muzzle, chest, barrel, haunches, legs, paws, tail) are joined with smooth unions in a signed distance field and meshed with surface nets. Normals come from the field. Each vertex is skinned to a 19-bone skeleton (body, neck, head, two tail bones, two per leg, and brow, cheek and ear bones for each side of the face) with smooth weights across the joints, so expressions move the sculpted surface itself. The markings are painted into vertex colours, and ambient occlusion from the same field darkens the creases. The tail is a tapered chain of nine rounded segments along a curve, with weights blended between the two tail bones so it bends as one piece from base to tip. Each paw has three toes sculpted into it, with soft grooves between them. The mesh is closed everywhere, including the soles: the sculpt grid starts well below the floor, because a raised paw shows its sole and an open sole looks hollow. On a leg, weights blend only across the joint next to the vertex, and each paw is rigid on its lower leg bone, so a raised paw keeps its full round volume. The ears are sculpted into the head (no separate flaps), hang close against the cheeks with almost no outward splay, are weighted to their own ear bones and driven by springs, so there is no seam. Eyes, nose, smile line, blush and tag are placed on the surface by marching onto it. The violet collar is a tube traced around the sculpted neck surface, so it hugs the neck evenly from every angle. Eyelids take the fur colour painted around each eye.
- The sculpt runs in a Web Worker (`dog-worker.js`, about 0.2 to 0.35 s) after the page is interactive, at grid size `0.02` (`0.026` on phones and low-core devices). If the worker fails, it runs on the main thread. No model file or loader is downloaded.
- Fur is `MeshPhysicalMaterial` with vertex colours, roughness about `0.75` and a warm sheen. Only the eyes and nose are glossy. Lighting is a warm key that casts a soft shadow onto a `ShadowMaterial` floor, a gentle fill and a lilac rim light that draws the outline. The mascot uses neutral tone mapping so the colours stay true.
- Keep proportions and colours in sync between `src/assets/js/dog.js` (3D) and `build/mascot.py` (SVG poster, call-to-action art and `concepts/`).
- After the scene: Scout blinks, breathes, wags a little, and its head follows the pointer. Clicking or tapping it ("Say hello to Scout") gives a big wag, a happy squint and a small nod. That motion settles to a still frame within `4.5s` (`SETTLE_MS`).
- 3D is used only for hero visuals: the puppy on Home and the knowledge graph on `/product/enterprise-knowledge-graph/`. Do not add more WebGL canvases per page.
- A static SVG poster (Scout sitting) shows if WebGL is missing. It is hidden while the scene runs.
- Load `scene.js` after the page is interactive (`requestIdleCallback`). It must never delay LCP.
- The scene is wrapped in `role="img"` with an `aria-label` that describes the fetch. The canvas and the flying chips are `aria-hidden`.
- Reduced motion: the finished scene as one still frame (Scout sitting and facing the visitor, the cards in their arc, the brief complete), no walk, no pointer tracking, no control button.
- Pixel ratio is capped at 2.

### 10.2 Product illustrations

- Product UI on marketing pages is HTML in `build/mocks.py`, styled by `src/assets/css/mock.css`, using the same tokens as the site.
- Use fictional data only. Never real names, emails or customer data.
- Every illustration, 2D or 3D, tells the same story, so a visitor can follow it from page to page. The canon lives in the `build/mocks.py` docstring; change it there first:
  - Tuesday morning. Maya Chen (seller) owns the Meridian Logistics renewal: Proposal stage, two-year term, close date moved from Mar 31 to Apr 30.
  - On last week's call Ana Ruiz (VP Operations, Meridian) said the budget review moved to April. Maya promised renewal options by today, Tuesday. Ana emailed yesterday at 4:18 PM asking for them, so the Daily Brief puts that reply first.
  - Tom Becker (Procurement, Meridian) joins today's 10:00 check-in. The pricing follow-up is booked for Thursday at 2:00.
  - Ana asked for 12%. The playbook rule is "over 10% needs the regional director", then finance. Meridian has 2 open P1 cases in service management.
  - Other accounts: Northwind Freight (pilot, wants a second site), Altamira Foods and Kite Retail (no reply in two weeks), Cobalt Health (new, Priya Shah via Lena Kraus). Maya's manager is Sam Patel. Other sellers: Jonas Weber, Aisha Khan.
- The owner renamed the source's "Harbourline Logistics" to "Meridian Logistics". `tools/htmlcheck.py` maps the old name when it compares against `Scout website.html`.
- Illustrations have no visible caption (the owner removed "Illustrative example with fictional data"). Their `aria-label` still describes them as examples. Invented numbers (discounts, SLA, dates) stay inside illustrations and are never stated as results in page copy.
- Supporting text around the written copy (hero buttons, pills, labels, step counters, form messages) may be added. The written copy in `Scout website copy.md` is never reworded, and `python3 tools/copycheck.py` must report 0 missing lines.
- Each illustration sits in a `figure` with a `role="img"` wrapper and an `aria-label` that describes what it shows. Text inside is decorative and may be smaller than 12px at small widths. The minimum text size rule (2.2) applies to everything outside illustrations.
- The demo page's six steps (`/demo/`) change as the page scrolls. On screens at least 980px wide that are tall enough to show the whole card below the nav (about 610px for the current steps), the steps card is `position: sticky` below the nav inside a runway (`.demo-runway`, sized in `main.js` to the card height plus half a viewport height per step). Each stretch of scroll shows the next step, the new card slides in from the right (from the left when scrolling back up), and after step 6 the card releases and the page continues. **One gesture = one step** (owner decision, the one exception to "no scroll-jacking" in section 10). While the card is pinned, a wheel or trackpad gesture moves exactly one step, and the rest of that gesture's momentum is ignored until it has been quiet for `260ms`. Scrolling arriving from above always opens on step 1, and from below on step 6, however fast it was. At step 6 going down, or step 1 going up, the page scrolls on normally, so nobody is trapped. With Lenis, this is Lenis's `virtualScroll` hook; without it (reduced motion), a non-passive `wheel` listener does the same. Keyboard page scrolling and scrollbar dragging are not gated, and the step follows the scroll position.
  - The card is centered vertically in the viewport while pinned (never closer to the top than the nav allows), and all six steps share the height of the tallest one, so nothing jumps when the text changes. Each step gets half a viewport height of scrolling. While pinned, one still glass card holds all six steps (`main.js` moves `.lg` from the panels to `.demo__panels`, so glass is never stacked). Only the content changes: the old step fades out in `500ms`, and the new one fades in over `900ms` after a `160ms` overlap and settles `8px` over `1100ms`. Nothing else animates, so the box never moves, flashes or resizes. Fast scrolling cancels the previous step's animation first. Scroll events are handled once per frame.
  - Clicking a step, using the arrow keys, Home or End, or pressing Next updates the card at once and scrolls to that step's stretch, so scroll position and the selected step always agree. The scroll handler ignores in-between steps while that glide runs.
  - Under 980px wide or 700px tall there is no runway: tap or click works as before, and Next glides to the card if it is off screen.
  - Reduced motion: no slide, instant scroll, same stepping.
  - The steps have no "Fictional seller and account" footer and no "(illustrative)" tag on Scout's answers. The hero sentence already says the seller and account are fictional.
- Inside illustrations, use `div` with `.h4`, `.h5`, `.h6` classes, not heading elements, so the page outline stays clean.
- An illustration never crops its content mid-card. Window frames keep their `16 / 10.2` ratio on desktop; where the text-size floor makes content taller in narrow containers, the frame grows (for example Inbox goes to `16 / 17` under a `560px` container) or the list fades out at the bottom.
- SVG connector lines inside illustrations use `vector-effect: non-scaling-stroke`. Animate them with opacity, not dash offsets, because dash lengths are unreliable with non-scaling strokes.

## 11. Accessibility baseline (WCAG 2.2 AA)

- Landmarks on every page: `header`, `nav` (labelled), one `main` with `id="main"`, `footer`. Skip link first.
- Page `<title>` and meta description from the handoff. On in-page route changes, update the title, move focus to the H1 and announce the change.
- Keyboard: every action works with keyboard alone, in a logical order, with no traps. Focus order matches visual order.
- Focus is never hidden behind sticky bars (WCAG 2.4.11). Use `scroll-padding-top`.
- Targets at least `44px` (the handoff requires it, above the `24px` WCAG minimum).
- Dragging has a non-drag alternative (WCAG 2.5.7).
- Do not require re-entering information already provided (WCAG 3.3.7).
- Language: `<html lang="en">`. Mark other languages with `lang`.
- Links have meaningful text. No "click here". Links that open a new tab say so.
- Do not use color, shape or position alone to convey meaning.
- Video has captions and a transcript. No autoplay with sound. Autoplaying video has a pause control.
- Respect `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`, `prefers-color-scheme` and `forced-colors` (in forced colors, borders and focus rings use system colors).
- Text spacing override: layouts survive `line-height: 1.5`, `letter-spacing: 0.12em`, `word-spacing: 0.16em` with no clipped text.

## 12. Signature detail

The signature is the light itself: violet aura behind Liquid Glass, with the specular rim and pointer sheen on every box. There is no notch or divider shape. Do not reintroduce shapes from the reference frames.

## 13. Content rules for UI text

- State what Scout does. No slogans (master spec 29 December 2026, Part 2).
- Eyebrow labels only when they add information (the home descriptor, the case study line, the About start date, the results caveat). Never one that repeats the breadcrumb or heading.
- Numbers `01, 02, 03` only for real sequences: "How Scout works" and "What happens next". Demo steps and references inside illustrations are sequences too. Cards, layers and statements are not numbered.
- Each result graphic must show only data we have. "About 3 hours": the With Scout bar is shorter and the gap is an outlined "3 h saved" segment. "30%" has no chart until real time-series data exists.
- Launch switches live in `build/config.py`: encryption, retention and testing lines (`SECURITY_CONFIRMED`), client quotes (`QUOTES_APPROVED`), `BOOKING_URL`. Never switch one on without the confirmation it names. Claim no certification.
- No `[BRACKETED]` placeholders: the build fails on one.

- Sentence case for buttons, tabs, headings and labels.
- Buttons are verbs. Links say where they go.
- No exclamation marks, no emoji in UI chrome, no "Oops".
- Error text says what happened and what to do next.
- Numbers use units and context ("About 3 hours less admin work a week").
- Leave out anything still unconfirmed. Never invent replacements.

## 14. Pre-merge checklist (the agent runs this on every UI change)

- [ ] Only tokens used. No raw colors, sizes or shadows.
- [ ] Text contrast at least 4.5:1, non-text at least 3:1, measured for new pairs.
- [ ] Glass follows section 4: correct variant, no glass on glass, fallbacks for reduced transparency, increased contrast and forced colors.
- [ ] One Primary button per view. All buttons 44px, correct variant.
- [ ] All states from section 9 implemented, with a visible focus ring.
- [ ] Keyboard-only walkthrough done. Menus close on Esc and outside click. Focus returns correctly.
- [ ] Heading order correct, landmarks present, one H1.
- [ ] Images have alt text or `alt=""`. Complex visuals have a text alternative.
- [ ] Animations use transform and opacity, have a reduced-motion version, and content shows without JS.
- [ ] Layout checked at 320px, 390px, 820px, 1440px, and at 200% and 400% zoom.
- [ ] Table wrappers show no scrollbar at 1024px and 1440px.
- [ ] Reduced-transparency, increased-contrast and reduced-motion modes checked.
- [ ] No copy, logos, certifications or figures that the handoff marks unconfirmed.
- [ ] `ui.md` updated if a new token, component or rule was added.
- [ ] `python3 tools/copycheck.py` and `python3 tools/htmlcheck.py` report 0 missing lines.
- [ ] Illustration examples follow the story canon in 10.2 (names, days, numbers agree across pages).
- [ ] `python3 tools/checks.py` and `python3 tools/cdp.py axe <url>` pass for changed pages.
- [ ] Anything not verified is stated in the report.

## 15. Open decisions

| Decision | Current default |
| --- | --- |
| Signature | Aura plus Liquid Glass (section 12). No notch |
| Surfaces | Liquid Glass, restored at the user's request after the master spec's flat design. Owner to confirm |
| Dark hero | Off. All heroes are light |
| Dark mode for marketing site | Not planned. Product UI has a dark mode |
| Framework | Python static generator (`build/build.py`, no Node on this machine) with GSAP, three.js and Lenis vendored in `src/assets/vendor`. Can move to Astro later without changing tokens or markup |
| Accent | Violet `#7629F7` only. Text variant `--accent-text`, dark variant `--accent-on-dark` |

> Liquid Glass (section 4) is the current visual design again, reversing the master spec's flat-surface decision of 29 December 2026 at the user's request (owner to confirm). Labels stay in sentence case without monospace, as the master spec set; where older notes mention mono or uppercase labels, the master spec wins.
