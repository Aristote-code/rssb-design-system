# Table: UX benchmark

Wave C3. Brief: `audit/briefs/table.md` (Sandra `410:2186`, `410:2133`, `421:36165`, `411:8113`); shared rules: `audit/briefs/README-display-overlay.md` (§5.1 density, §5.2 status, §5.5, §7 Q13).

Method: Mobbin standard search only, every screen opened with `mobbin_get_screen_detail` before being described; nothing saved to the account. Row heights below are **estimates**: the 1920-wide web captures appear to be a ~1440 px viewport scaled ×1.33 (measured px ÷ 1.33 ≈ CSS px); Mobbin does not state the scale.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows | Row height (est. CSS px) |
|---|---|---|---|---|
| 1 | Airwallex, web (reimbursements) | [screen](https://mobbin.com/screens/2022cc2c-c844-4524-8989-6f906a9b8810) | Card-contained table: search + filter selects above, checkbox column, amounts right-aligned with a secondary line ("1 reimbursement"), status Badges with words ("Draft", "Pending your approval"), one "•••" row action, pagination + rows-per-page + range below. | ~56 (two-line cells) |
| 2 | QuickBooks, web (bank transactions) | [screen](https://mobbin.com/screens/493f00d3-7e49-4996-882f-40e02f8a1d1e) | Dense officer-style table: grey header, zebra rows, sorted Date ▼, Spent / Received right-aligned, per-row "Post" link + chevron menu, range and page field in the toolbar. | ~39 |
| 3 | Mercury, web (transactions) | [screen](https://mobbin.com/screens/ee50b360-f122-40cf-8e96-61567d032bc0) | Rows grouped under collapsible counterparty headers, small grey column headers, sort arrow on Date, amounts right-aligned with tabular cents, "Failed" Badge, range + Previous/Next below. | ~49 |
| 4 | Uniswap, web (token list) | [screen](https://mobbin.com/screens/364e68e7-b4c4-46a4-826c-1ae343e637bb) | Ranked table, avatar + name, all numbers right-aligned, sorted TVL ↓ shown in the header, "Page 1 of 5" below. | ~57 |
| 5 | Clerk, web (admin) | [screen](https://mobbin.com/screens/3d5572e8-0f48-4e62-9abf-ed8f2e6dab6c) | Subtle header fill, status Badge with a tick and the word "Succeeded", monospace IDs, a "⋮" overflow per row, "Showing 3 items" + Previous / Next. | ~41 |
| 6 | Kraken, web (assets) | [screen](https://mobbin.com/screens/6c0cd603-732a-43d1-a6e7-22351b72fbf1) | Two-line cells (name + ticker) with avatar, numbers right-aligned, no row dividers, generous spacing. | ~62 (two-line + avatar) |
| 7 | AWS Health, web (admin) | [screen](https://mobbin.com/screens/2e83f4b0-7503-4d6e-b103-d61712d69cde) | Wide status grid: service names wrap to two lines, status icons per day, numbered pagination top right. | ~43 single-line, ~56 two-line |
| 8 | Quicken, web (report) | [screen](https://mobbin.com/screens/a58f9efe-788c-4202-ad49-c657e7a64319) | Expandable hierarchy rows (tree table) with totals; out of scope for v1, shown for contrast. | ~64 |
| 9 | Lloyds Mobile Banking, iOS | [screen](https://mobbin.com/screens/00c91d4e-b681-4e5f-8a2f-a652026da1ca) | Mobile has **no table**: one row per transaction (merchant icon, name, amount, running balance, chevron to details), grouped by day, chunked by month tabs. | — |
| 10 | Wealthfront, iOS (activity) | [screen](https://mobbin.com/screens/9bfbb8e0-6a24-44d8-9b26-7bca9a16c7ce) | Mobile list: title + date line left, amount right, grouped by month headers. | — |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| IBM Carbon Data table | https://carbondesignsystem.com/components/data-table/usage/ | Row heights 24 / 32 / 40 / 48 / 64 (xs–xl), xl only for two-line rows; toolbar height matches row height; in batch mode row actions and overflow menus are disabled; three-state sort, unsorted icons on hover; zebra optional; overflow menu persistent by default; expandable rows supported. |
| GOV.UK Table | https://design-system.service.gov.uk/components/table/ | "align the numbers to the right in table cells"; use `<caption>` like a heading; a small-text modifier for small screens; no zebra. |
| USWDS Table | https://designsystem.digital.gov/components/table/ | "A responsive stacked table collapses at narrow widths for better readability on small screens"; "A scrollable table is ideal for dense data"; sortable example uses `aria-sort` and a polite live region for announcements. |
| GitHub Primer DataTable | https://primer.style/components/data-table | Density condensed / normal / spacious; row actions in the last column without a visible header; with several actions start with a menu and pull out at most one. |
| Atlassian Dynamic table | https://atlassian.design/components/dynamic-table/usage | Pagination at the end of the table; do not rely on highlighted rows alone to show selection; make edit labels unique per row. |
| Adrian Roselli, Under-engineered responsive tables | https://adrianroselli.com/2020/11/under-engineered-responsive-tables.html | Scroll wrapper `<div role="region" aria-labelledby="caption-id" tabindex="0">`; `tabindex="0"` satisfies WCAG 2.1.1 keyboard for the scroll area. |
| Material data tables (52 / 56 header) | https://m2.material.io/components/data-tables | Not verified (page did not render; figure from a search snippet only). Not used as evidence. |

## 2. Pattern comparison

| Choice | Airwallex | QuickBooks | Mercury | Uniswap | Clerk | Kraken | Carbon | Primer | USWDS | Figma (Sandra) |
|---|---|---|---|---|---|---|---|---|---|---|
| Row height | ~56 | ~39 | ~49 | ~57 | ~41 | ~62 | 48 default (24–64) | 3 densities | — | **70** |
| Header fill | none | grey | none | none | subtle | none | grey | — | — | Neutrals100 |
| Header case | UPPER | Sentence | Sentence | Sentence | UPPER | UPPER | Sentence | — | — | Sentence |
| Zebra | no | yes | no | no | no | no | optional | — | optional | no |
| Numbers right-aligned | yes | yes | yes | yes | n/a | yes | — | — | — | not shown |
| Status | Badge words | — | Badge word | coloured % | Badge + icon + word | coloured % | — | — | — | Badge |
| Row actions | one "•••" | link + menu | "+" button | none | one "⋮" | none | overflow menu | ≤ 1 out, rest in menu | — | **eye, edit, red trash icons** |
| Selection | checkboxes | checkboxes | no | no | no | no | checkboxes + batch bar | — | — | checkbox |
| Pagination | under, + rows/page + range | toolbar | under + range | under | under + count | — | under | — | — | under |
| Small screen | — | — | — | — | — | — | — | — | stacked or scroll | 2 columns only |

Takeaways:
- Comfortable member-style tables sit around 56 (Airwallex, Uniswap, two-line AWS rows); dense officer tables around 40–48 (QuickBooks, Clerk, Mercury; Carbon default 48). **No inspected table uses 70**; only two-line cells with avatars approach 62 (Kraken).
- One overflow menu per row is the norm (Airwallex, Clerk, Carbon, Primer); three always-visible icons per row is not.
- Mobile banking never shows a desktop table: it becomes a list of rows that open a detail page (Lloyds, Wealthfront), which is USWDS's stacked pattern.

## 3. Recommendation

- **Density**: `comfortable` 56 (default, member-facing) and `compact` 44 (officer back office). Evidence: Airwallex / Uniswap (~56), QuickBooks / Clerk / Mercury (~39–49), Carbon (48 default, 64 only for two-line rows). A two-line cell (name + National ID) fits in 56: 20 + 20 + `space-8` × 2. Rows grow when text wraps; heights are minimums.
- **Small screens (below `breakpoint-md`)**: `stack` for `comfortable` tables, `scroll` for `compact` tables (default follows `density`; either can be set). Stack = one card per row: the primary cell is the title and the link to the record (the whole card is the target, with a `chevron-right`, as Lloyds does), the status Badge at the top right, the amount right-aligned, the remaining columns as a `<dl>` of header / value pairs; columns can opt out of the card (`hideInStack`) when the detail page shows them. Scroll = horizontal scroll in a focusable region (Roselli), first column sticky. Evidence: USWDS (stacked for readability, scroll for dense data), Lloyds, Wealthfront.
- **Row actions**: the record link in the primary cell is the main action (no whole-row click on desktop, brief). Beyond that, **at most one visible action with a text label** (ghost Button `sm`, e.g. "Pay", "View") and a `more` icon Button opening a menu for the rest (Primer: pull out at most one; Carbon, Airwallex, Clerk: one overflow). No icon-only eye / pencil / trash trio: three unlabeled icons per row are hard to tell apart for members with varied literacy, and a red trash per row is status-colour noise. Destructive actions live in the menu and confirm in an `alertdialog`.
- **Selection and bulk actions**: checkbox column; when ≥ 1 row is selected, a bar replaces the table toolbar ("3 claims selected", bulk actions, Clear), and per-row actions are disabled (Carbon). Selection is shown by the checked box, not by the fill alone (Atlassian).
- **Numbers**: right-aligned, tabular figures, unit in the header ("Amount (RWF)") (GOV.UK, every product). Direction of money (in / out) uses a sign ("+", "−") and may add `text-success` for credits; colour is never the only cue.
- **Status**: Badge words (README §5.2); Clerk's tick + word is the model.
- **Header**: `caption-bold`, `text-secondary` on `bg-subtle`, sentence case (DESIGN Writing; the uppercase labels in Airwallex, Clerk and Kraken are a style RSSB does not use). Sortable headers per APG sortable table with `aria-sort` and a status announcement (USWDS).
- **Footer**: summary ("Showing 21–30 of 238 claims") + Pagination; officer (`compact`) tables add a rows-per-page Select (10 / 25 / 50) (Airwallex, Carbon; see `pagination.md`).
- **No zebra by default** (GOV.UK, 6/7 products); dividers `border-default`.
- **Out of v1**: grouped rows and tree rows (Mercury, Quicken), inline editing (APG grid).

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Rows 70, header 52 / 68 | Sandra `421:36165` | ~40–57 observed; Carbon 48 default | **Change**: 56 / 44 by density, header same height as rows |
| Cell padding 40 / 24 | Sandra | Tighter so 6+ columns fit | **Change** (brief already): `space-16` / `space-8` (compact `space-12` / `space-4`) |
| Header fill Neutrals100, 12/20 700 | Sandra `411:2800` | Subtle header fill common (QuickBooks, Clerk) | **Keep** the fill (`bg-subtle`), **change** text to `caption-bold` 14 |
| Eye, edit, red trash icons per row, no hit area | Sandra `410:2133` | One labelled action + overflow menu | **Change**: primary-cell link + ≤ 1 text action + `more` menu; delete inside the menu with a confirmation |
| Hidden `More` option | Sandra | Overflow menu is the standard | **Keep** and make it the default container for extra actions |
| Hover `#FCFBFE`, selected `#F9F8FD` | Sandra | Selected must differ from hover and not be colour-only | **Change** (brief already): `bg-subtle` / `bg-primary-subtle` + checked checkbox |
| Mobile breakpoint: two columns (name, action) | Sandra `421:31223` | Stacked cards (USWDS, Lloyds, Wealthfront) | **Change**: `stack` (comfortable) or `scroll` (compact); never silently drop columns |
| Filter chips above the table | Sandra `416:5770` | Page toolbar of Input / Select / Button (Airwallex, Mercury) | **Keep** outside `Table` (brief already) |
| Ten booleans on one cell | Sandra `410:2186` | Composition | **Change** (brief already) |
| Empty table replaces the header | Sandra Breakpoint3 | Keep header, EmptyState row | **Change** (brief already) |
| No sort, loading, error, focus states | Sandra | Required | **Add** (brief already) |

## 5. Open questions answered

- **README §7 Q13a / brief Q1: 56 / 44 or Figma's 70?** **56 / 44.** Evidence: the ten inspected tables sit at ~39–62 (est.), Carbon's default is 48 and its 64 is only for two-line rows. 70 shows about a fifth fewer rows than 56 for officers paging through 1,000+ members, with no readability gain (cell text is 14/20 in every case). Not a brand call.
- **README §7 Q13b / brief Q2: scroll or stack on phones?** **Stack for member-facing (`comfortable`), scroll for officer (`compact`)**, as the density-linked default. Evidence: USWDS states both uses; every mobile banking example (Lloyds, Wealthfront) turns rows into list items. This changes the brief's "scroll everywhere" default.
- **Whole-row click?** Desktop no (brief); stacked cards yes, through the title link stretched over the card, with a visible chevron (Lloyds). The card holds no other interactive element except the `more` Button, which sits above the stretched link.

## 6. Token and spec implications

- `table-row-comfortable-height` 56, `table-row-compact-height` 44 (MISSING): keep.
- `breakpoint-md` 768 (MISSING): switches `stack` / `scroll`.
- `z-sticky` (MISSING) for the sticky header and sticky first column; see DECISIONS D-X1 for the corrected stacking order.
- Spec changes: `responsive` default derives from `density` (`comfortable` → `stack`, `compact` → `scroll`); add `hideInStack` on `TableHead`; `TableRowActions` = optional one labelled action + `more` menu (depends on the Dropdown menu brief, `audit/briefs/dropdown-menu.md`); footer pattern = summary + optional rows-per-page Select + Pagination.
