# Card: UX benchmark

Wave C2. Brief: `audit/briefs/card.md` (canonical `2146:314`, `2146:10891`, `2146:10898`; Daniel `560:14178`); shared rules: `audit/briefs/README-display-overlay.md` (§2, §4, §5.3, §7 Q6).

Method: Mobbin standard search only; every screen below was opened with `mobbin_get_screen_detail`; nothing was saved to the Mobbin account. Radii and paddings are estimates. The m3.material.io card page did not render; Material is cited through Google's Android Compose card documentation.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Lloyds Mobile Banking, iOS (home) | [screen](https://mobbin.com/screens/79ee9615-7e38-44c5-9386-c3811168a0ad) | White cards (radius ~16) on a light grey page, **no edge, no shadow**; the card header "Everyday →" is a link; rows inside are separate links (logo tile, account name, balance) split by dividers. |
| 2 | Neo Financial, iOS (accounts home) | [screen](https://mobbin.com/screens/838774cb-f87f-48ef-9e6c-40bc39a62daa) | White cards on grey, no edge; a promo card with media bleeding on the right (horizontal layout) and one button; a "For you" card = icon tile + title + description, the whole card tappable. |
| 3 | Expensify, web (home dashboard) | [screen](https://mobbin.com/screens/5c6bc8ae-2ffc-493d-bbac-c3b807e93089) | Cards as quiet tinted fills on a tinted page, no edge, radius ~16, generous padding; "Awaiting approval $217.25" is a whole-row link with a chevron; to-do rows each carry a small "Begin" button; a "Done" neutral badge with a tick. |
| 4 | Stripe, web (balances) | [screen](https://mobbin.com/screens/ec4bf8ef-b6b8-4fb7-b866-293ac767904e) | The page uses **flat sections** (heading + dividers) instead of cards; a dashed-edge empty slot "+ Set up automatic payouts"; a dismissible tinted info banner. Cards are not needed for every group. |
| 5 | On, iOS (checkout payment) | [screen](https://mobbin.com/screens/8a443dd9-c973-4465-ac2d-48494644d199) | Selectable option cards: the selected one has a **filled radio** and a darker edge and expands to reveal the card fields; unselected rows show an empty radio; no tint. |
| 6 | Airbnb, iOS (payment method) | [screen](https://mobbin.com/screens/9c590bc9-f067-4b7b-bfbf-ab6af8086e36) | Options grouped in one bordered container (radius ~12) with dividers, radios on the right, selection shown by the radio only. |
| 7 | Shopify, web (Bill Pay) | [screen](https://mobbin.com/screens/66edc694-d169-4c8d-9c07-dd660afc708d) | A table inside a white bordered container (radius ~12) on a grey page; tabs in the container header. |
| 8 | Contra, web (invoices, empty) | [screen](https://mobbin.com/screens/5aa3d019-3e42-485b-938d-d5ccc4afebba) | A bordered container (edge, no shadow) holding the list header ("0 invoices") and an empty state. |
| 9 | Thumbtack, iOS (loading) | [screen](https://mobbin.com/screens/8d1ba56e-851d-4e85-af50-4d47d5f23638) | Result cards on a white page drawn with a **thin edge** (radius ~16), not a shadow; skeleton content inside. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| IBM Carbon Tile | https://carbondesignsystem.com/components/tile/usage/ | Base tile may hold buttons/links; clickable tile = one navigation target, "clickable tiles cannot contain separate internal CTAs", right-aligned arrow signals navigation; selectable tiles select on click anywhere, show **radio (single) or checkbox (multi) icons in the enabled state**, not only when selected; "A border shows that a flagged tile is operable". |
| GOV.UK Summary list, summary card | https://design-system.service.gov.uk/components/summary-list/ | Use a card for several summaries of the same kind of thing; unique card title; whole-card actions sit in the **card header after the title**, 2–3 at most, short labels with visually hidden context; "Do not use summary cards if you only need to show a small amount of related information." |
| Inclusive Components, Cards | https://inclusive-components.design/cards/ | Whole-card click: one link in the heading, stretched over the card with a pseudo-element; do not wrap the whole card in a link (its name becomes all the card text); keep other links few and raise them above the stretched link. |
| Android Compose Card (Material 3) | https://developer.android.com/develop/ui/compose/components/card | Three card types: filled, elevated (shadow), outlined (edge); a Card presents "a single coherent piece of content"; cards are not clickable by default (opt-in `onClick`). |

## 2. Pattern comparison

| Choice | Lloyds | Neo | Expensify | Stripe | On | Airbnb | Shopify | Thumbtack | Carbon | GOV.UK | Figma canonical |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Separation from page | fill on grey page | fill on grey | tint on tint | no card | edge | edge | edge on grey | **edge on white** | fill layer / border when operable | border | **edge + shadow** |
| Shadow | no | no | no | — | no | no | no | no | no | no | yes (subtle) |
| Radius | ~16 | ~16 | ~16 | — | ~8 | ~12 | ~12 | ~16 | — | — | 10 |
| Whole-card link | header link + row links | yes | row links | — | — | — | — | — | clickable tile + arrow | no (header actions) | no |
| Actions | arrow in header | one button | per-row buttons | — | — | — | tabs in header | — | internal CTAs (base) | header, 2–3 | footer "Learn more →" |
| Selection cue | — | — | — | — | radio + edge | radio | — | — | radio/checkbox always shown | — | tint + 1.5-px edge |
| Category eyebrow | — | — | — | — | — | — | — | — | — | — | "CATEGORY" indigo + dot |

## 3. Recommendation

1. **Name it `Card`.** Material, Polaris, GOV.UK ("summary card") and web developers all say card; "Container" means a layout wrapper in every CSS framework and would collide.
2. **Edge, not shadow, by default.** RSSB's `bg-page` and `bg-surface` are both white in light, so the card must be separated by its edge (Thumbtack, Shopify, Contra, Airbnb, GOV.UK, Material "outlined"). Products that drop the edge do so because their page is grey (Lloyds, Neo) or tinted (Expensify). A static shadow adds little on white, does not read in dark (DESIGN Elevation), and blurs the signal that `shadow-float` means "floating above the page". Default card = `bg-surface` + `border-default`, no shadow.
3. **Do not wrap every section in a card** (Stripe; GOV.UK "Do not use summary cards if you only need to show a small amount of related information"). A card is one thing (a claim, a dependant, a contribution period) or a group the member scans as a unit; page sections are headings + dividers.
4. **Three uses, three patterns** (Carbon, Inclusive Components): a static card holds buttons/links; a **link card** is one link in the title stretched over the card, with a trailing `chevron-right` (Lloyds, Carbon arrow) and nothing else interactive; a **selectable card** is the label of a real radio or checkbox that is **visible in every state** (On, Airbnb, Carbon).
5. **Whole-card actions go in the header** (GOV.UK summary card, Lloyds "Everyday →"): add an optional `CardHeader` action (e.g. "Change", "View all"); the footer stays for the forward action ("Pay contribution").
6. **Padding steps down on phones**: `space-24` ≥ `breakpoint-sm`, `space-16` below (Lloyds/Neo ~16 on phones); members on small phones get the width.
7. **No coloured category text.** An indigo eyebrow is the link colour (`text-link`); members with less experience tap coloured text. Eyebrow in `text-secondary`; the decorative dot goes (a dot reads as a status dot, Carbon shape indicator).

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Name "Card" vs Daniel's "Container" | canonical / Daniel note | "card" (Material, GOV.UK, Polaris) | **Keep `Card`** |
| Edge + `Shadow - Subtle` by default | `2146:314` | edge on white pages (Thumbtack, Shopify, GOV.UK, Material outlined); no static shadow in any surveyed product | **Change**: default `variant="outline"` = `bg-surface` + `border-default`, no shadow. `shadow-subtle` is not used by Card |
| Daniel styles Plain / Shadow / Border / Hover | `560:14178` | outlined / filled (Material) | **Change**: two variants, `outline` (default) and `subtle` (`bg-subtle`, no edge: a group inside a card or panel). Shadow-only dropped (brief already) |
| Radius 10 (canonical), 16 (Daniel) | | 12–16 in sample | **Keep brief**: `radius-lg` (12) |
| Padding 24 | `2146:314` | ~16 on phones, 24–40 desktop | **Change**: `space-24` ≥ `breakpoint-sm`, `space-16` below, automatic; `padding="md"` forces `space-16` everywhere (dense grids) |
| Eyebrow "CATEGORY" 12/16 700 upper case, indigo, with 8-px dot | `2146:314` | sentence case; colour for links only | **Change**: eyebrow `caption-medium`, `text-secondary`, sentence case, no dot (drops `MISSING: status-dot` for Card) |
| Footer link "Learn more →" | `2146:10891` | named action; header for whole-card actions (GOV.UK) | **Keep brief** (Button `tertiary` `sm` with `arrow-right`, verb + noun) **and add** optional `CardHeader` `action` slot |
| Selected: Primary50 fill, 1.5-px Primary edge | `2146:10898` | real radio/checkbox visible in all states (Carbon, On, Airbnb) | **Change**: leading Radio/Checkbox always visible; selected = checked control + `bg-primary-subtle` + `MISSING: border-selected` at `border-width` (1 px, no weight jump); **drop the corner tick icon** (the checked control is the cue) |
| Whole card as a link | Daniel Hover style; brief `asChild` | stretched title link (Inclusive Components); one target, arrow (Carbon) | **Change**: no `asChild` wrapping; `CardTitle` takes `href` and stretches its link; trailing `chevron-right` `icon-20`; hover `border-strong`; focus ring on the card via `:focus-within`; no other interactive elements in a link card |
| Media slot, horizontal layout | Daniel Size=Small | promo/feature cards with media (Neo) | **Keep brief** (optional `CardMedia`, horizontal stacks below `breakpoint-sm`) |
| Description `Neutrals500` | canonical | `text-secondary` | **Keep brief** |
| Daniel icon-only arrow button | `560:14178` | named action | **Keep brief** (dropped) |

## 5. Open questions answered

- **README §7 Q6a / brief Q1: Card or Container?** **`Card`.** Evidence: Material and GOV.UK names; "container" is the layout term in CSS frameworks and would make "Container" ambiguous in code reviews. Not escalated; Daniel should be told the reason.
- **README §7 Q6b / brief Q2: edge plus shadow by default?** **Edge only.** On RSSB's white page the edge does the work (Thumbtack, Shopify, GOV.UK); no surveyed product puts a static shadow on content cards; shadows stay the signal of floating layers (`shadow-float`).

No escalation for Card.

## 6. Token and spec implications

- `MISSING: border-selected` stays (selected card edge).
- `MISSING: status-dot` is no longer needed by Card (and not by Avatar): drop it unless another component claims it.
- `shadow-subtle`: its usage note ("Cards and panels that sit on the page") and DESIGN Elevation ("Card, panel: `shadow-subtle`, or a `border-default` edge") should name the edge as the Card default and keep `shadow-subtle` for panels that sit on `bg-subtle` page areas only, or retire it if no other component uses it (design owner).
- `text-link` usage note: remove "eyebrow labels" (links and the selected nav item only).
- Spec: `variant` `outline | subtle` (default `outline`); `padding` `responsive | md` (default `responsive`: 24 / 16 at `breakpoint-sm`); `orientation`; `selected` only through a `CardSelectable` wrapper that renders the Radio/Checkbox; `CardHeader` `action` slot; `CardTitle` `as`, `size`, `href` (stretched link); remove `asChild` from Card. Depends on Radio and Checkbox (forms wave) for the selectable pattern.
