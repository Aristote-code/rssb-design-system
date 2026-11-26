# Accordion: UX benchmark

Wave C3. Brief: `audit/briefs/accordion.md` (only source: Eric's draft `2220:625`); shared rules: `audit/briefs/README-display-overlay.md` (§4 radius, §5.3 states, §6 `accordion-indicator`, §7 Q11).

Method: Mobbin standard search only, every screen opened with `mobbin_get_screen_detail` before being described; nothing saved to the account. Design-system facts were read from the linked pages.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Coinbase, web (Coinbase One FAQ) | [screen](https://mobbin.com/screens/1499ce26-aa86-4cf6-9dca-1c663d2fcff6) | One bordered card titled "Frequently asked questions"; rows with a bold question and a plain **plus** at the right edge; the open row shows a **minus** and the answer in grey below. No fill change on open. |
| 2 | Wise, web (settings) | [screen](https://mobbin.com/screens/73645a6d-9e0c-4568-895b-cd61218861ef) | Separate items, each with a category icon in a grey disc, title, one-line summary, and a **chevron** at the right; the open item lifts into a card with a shadow and holds a table of checkboxes and a Save button. |
| 3 | Grab, iOS (subscription terms) | [screen](https://mobbin.com/screens/0dd145a9-6ae6-4512-b940-d27c33e07e73) | Long policy text split into sections; heading row with a thin **chevron-up** at the right when open; dividers between sections; sticky CTA at the bottom. |
| 4 | Oportun, iOS (savings) | [screen](https://mobbin.com/screens/11e1bfce-6cdf-4641-95b2-6d5447315c73) | "Invites (0)" and "How it works" rows; a **chevron inside a neutral grey circle** at the right; divider between rows; the open item shows three steps with icons. |
| 5 | Revolut Business, iOS | [screen](https://mobbin.com/screens/1f15346f-8e27-42e2-ab2a-b5aebc9b0588) | Inside an account-details card, a quiet "Additional details" row with a **chevron-down**: progressive disclosure of secondary bank details. |
| 6 | Acorns, iOS (in a bottom sheet) | [screen](https://mobbin.com/screens/28fce0e2-d567-41ca-8f96-c6cb91d677c1) | Two expandable rows ("Base", "Custom") with leading data, a small grey **chevron** at the right; no box per item, the sheet is the container. |
| 7 | Quicken, web (report table) | [screen](https://mobbin.com/screens/a58f9efe-788c-4202-ad49-c657e7a64319) | Expandable table rows with a **caret on the left** (tree pattern: Assets › Cash & Checking › Real Estate). Shown for contrast: left carets belong to trees, not to FAQ-style accordions. |

No inspected product uses a filled brand-coloured disc as the indicator.

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Accordion | https://design-system.service.gov.uk/components/accordion/ | "Only use an accordion if there's evidence it's helpful for the user"; "Accordions hide content from the user. Not all users will notice them or understand how they work"; do not use for content all users need; no accordions within accordions; the heading button carries the words "show" / "hide" (read as "show this section"); section headings are `h2` by default; find-in-page support added in v4.5.0 (Jan 2023); summary lines only when needed and short; open sections remembered in session storage by default. |
| WAI-ARIA APG Accordion | https://www.w3.org/WAI/ARIA/apg/patterns/accordion/ | Each header `button` is the only child of an element with role heading + `aria-level`; `aria-expanded`, `aria-controls`; panel optionally `role="region"` with `aria-labelledby` (avoid too many landmarks); Enter / Space toggle; Tab moves; arrow keys not required. |
| NN/g, Accordions on desktop | https://www.nngroup.com/articles/accordions-on-desktop/ | "the caret and the plus work best according to our research"; allow several sections open; add Expand all / Collapse all; avoid accordions when most people need most of the content. |
| NN/g, Accordion icons | https://www.nngroup.com/articles/accordion-icons/ | The caret is "the safest icon choice"; it was the only icon tapped more than its label, yet 29 % of taps still landed on the label (the whole row must be the button); tested right-aligned only. |
| IBM Carbon, Accordion | https://carbondesignsystem.com/components/accordion/usage/ | Chevron at the `end` by default; `start` only for tree-like cases; a `flush` alignment for side panels and sidebars. |

## 2. Pattern comparison

| Choice | Coinbase | Wise | Grab | Oportun | Revolut Biz | Acorns | Carbon | GOV.UK | NN/g | Figma (Eric) |
|---|---|---|---|---|---|---|---|---|---|---|
| Indicator | plus / minus | chevron | chevron | chevron in grey disc | chevron | chevron | chevron | chevron + "Show"/"Hide" words | caret safest, plus OK | **filled indigo disc with plus; light disc with minus** |
| Indicator side | right | right | right | right | right | right | end | left of text | right (tested) | right |
| Indicator colour | brand line | neutral | neutral | neutral on grey | neutral | neutral grey | neutral | brand | — | brand fill |
| Container | one card, items separated by space | separate items, open one lifts | dividers | dividers | inside a card | inside a sheet | default or flush | dividers | — | separate bordered boxes, 24 gap |
| Open-state fill | none | card + shadow | none | none | none | none | none | none | — | indigo 6 % tint |
| Several open | yes (one shown) | yes | yes | yes | n/a | yes | yes | yes | recommended | one at a time |
| Summary line | no | yes | no | no | no | yes | no | optional, short | — | no |

## 3. Recommendation

- **Indicator: a quiet chevron, not a filled disc.** `chevron-down`, `icon-20`, `icon-strong`, at the end of the trigger row, rotating 180° when open (`duration-fast`, off under reduced motion). Evidence: NN/g (caret safest, tested at the right), Carbon (chevron at the end), and none of the six inspected FAQ-style products uses a brand-filled holder: five use a chevron (Oportun's sits in a neutral grey circle), Coinbase a plain line plus / minus. A plus is the second-best signifier but in RSSB products "+" already means "Add" (Button `leadingIcon="add"`: "Add dependant"), so a plus on a FAQ row competes with that meaning. Ten filled indigo discs in a FAQ make ten primary-looking marks per view, against DESIGN principle 3 (one clear next step).
- **The whole row is the button** (NN/g: 29 % of taps land on the label). Minimum height 56 (24 line + `space-16` × 2), titles wrap, chevron top-aligned to the first line.
- **Several open by default** (`type="multiple"`, NN/g, GOV.UK). With four or more items, show a "Show all sections" / "Hide all sections" ghost Button above the list (NN/g "Expand all"). `type="single"` stays available for short, mutually exclusive sets.
- **Content is findable**: `hidden="until-found"` where supported (GOV.UK added find-in-page). Never hide content everyone needs (GOV.UK, NN/g): eligibility rules a member needs before claiming stay on the page.
- **Two containers**: `variant="separated"` (Eric's boxes, the RSSB look, default on pages) and `variant="flush"` (dividers only, no box, no radius) for accordions inside a Card, a Dialog or a sheet (Carbon flush; Acorns, Revolut Business, Oportun), so a 12-radius box never sits inside another 12-radius box (README §4 nesting rule).
- **Mobile**: same component, full width; trigger padding `space-16` on all sides below `breakpoint-sm`; content padding `space-16`.
- **Open-state tint**: keep Eric's tinted trigger row on open (`bg-primary-subtle`) as RSSB's look: it is decorative, passes contrast and does not change meaning. Drop it in `flush` (it would make a tinted band inside a card).

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Filled indigo 32 px disc with plus (closed), light-indigo disc with minus (open) | Eric `2220:625` | Neutral chevron at the end (NN/g, Carbon, 6/6 products) | **Change**: `chevron-down` `icon-20` `icon-strong`, rotates on open, no holder |
| One item open at a time | Eric (one expanded shown) | Several open + Show all (NN/g, GOV.UK) | **Change**: default `multiple`; Show all / Hide all with ≥ 4 items |
| Separate bordered boxes, 24 gap | Eric | Both separated and divided lists are common | **Keep** separated (gap `space-8`, brief) as default; **add** `flush` for nested use |
| Expanded: indigo 6 % tint on the item | Eric | No product tints; harmless | **Keep** as tint on the trigger row only (`bg-primary-subtle`), not in `flush` |
| Inner white panel inside the tinted item | Eric `2220:696` | One surface | **Change** (brief already): one surface |
| Title 500 → 600 on open | Eric | No weight change in any example (reflows text) | **Change** (brief already): `content-accent` both states |
| Fixed 72 height, fixed 480 gap | Eric | Hug content; titles wrap | **Change** (brief already): padding + min height 56 |
| Radius 20/20/10/10, radial gradient stroke | Eric | Plain edge | **Change** (brief already): `radius-lg`, `border-default` |
| Heading level | none | Button inside a heading (APG, GOV.UK) | **Keep** brief: `headingLevel` default 3 |
| Hover, focus | missing | Required | **Add** (brief already) |

## 5. Open questions answered

- **README §7 Q11 / brief Q1: filled plus/minus discs or a quiet chevron?** **Chevron** (see §3). Evidence: NN/g icon study (caret safest), Carbon, GOV.UK, all six inspected products (Coinbase uses a plain unfilled plus, the rest chevrons; Oportun puts the chevron in a neutral grey disc, never a brand-filled one). Not a brand call: the indigo stays in the open-state tint and the focus ring.
- **Single or multiple?** Multiple by default (NN/g, GOV.UK). Brief default changes.
- **Remember open sections?** Optional `persist` (session storage) as GOV.UK does; off by default because RSSB's FAQ pages are short. Not needed for v1.

## 6. Token and spec implications

- `accordion-indicator` (MISSING, 32): **no longer needed**; remove from README §6.2.
- No new colour tokens: `icon-strong` (chevron), `bg-subtle` (hover), `bg-primary-subtle` (open row, separated variant), `border-default`.
- Spec props: `type` default `"multiple"`; `collapsible` (single only) default `true`; `variant: "separated" | "flush"` default `"separated"`; `headingLevel` 2 | 3 | 4 default 3; optional `showAllControl` (auto when ≥ 4 items). Remove nothing else.
- Motion: height + chevron rotation, `duration-fast` + `ease-standard`, none under reduced motion.
