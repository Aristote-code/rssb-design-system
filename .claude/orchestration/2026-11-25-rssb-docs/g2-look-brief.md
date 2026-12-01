# G2 look pass, step 1: the signature, proved on three real pages

Owner (2026-11-30): the goal is no longer to match what the Figma team drew. "What I want is to make a better design system, things that look better … you're going to tell me what you think, and we build together bit by bit." Asked whether to see two directions or one, the owner said: "Just build yours."

So this brief is the design lead's direction. It is a decision, not a menu. Build it exactly, in the components, so every page inherits it; then show it on three real pages. Where the brief is silent, keep what exists.

Working state: the G1 build (flush logo side menu, no rules, no big titles, spacing rhythm 8/16/24/48, one-line table header, real pages under `/screens/...`) is in the working tree, uncommitted, and passes the full verify. A snapshot of it is at git ref `refs/snapshots/g1-base` (compare with `git diff refs/snapshots/g1-base -- <path>`). "Before" pictures are in `docs/_review/g1/`.

Read first: `AGENTS.md`, `DESIGN.md`, `g1-real-pages-brief.md` with its five addenda (all still binding), `g2-benchmark-wise-uniswap.md`, and the specs and registry files of every component named below.

## The diagnosis (what is wrong with the look today)

Look at `docs/_review/g1/screen-list-page-staff-queue-1440-light.png`, `screen-dashboard-staff-1440-light.png` and `screen-dashboard-employer-1440-light.png`. The pages are correct and roomy but plain:
1. **Flat type.** These products are about money and counts, yet a figure (28px) barely leads its own card.
2. **Boxes in boxes.** Every block is a white card with a grey edge; cards hold more bordered cards ("Queues"). Nothing leads, the page is a grid of outlines.
3. **Timid colour.** Indigo lives on buttons and links only.
4. **Template details.** Round two-tone icon discs on every figure card, a grey band across the table header with bold labels, small square status badges, underlined IDs, a plain-text "Review" on every row, a top bar search and a person chip drawn as outlined boxes with shadows.

## The signature: calm and confident

Bold where the eye should land (numbers, the one hero block, the one filled button). Quiet everywhere else (fills instead of outlines, hairlines only between rows of data). Dense, crisp tables, because staff work in them all day.

### 1. Numbers lead
- A figure in a StatCard is `heading-4` (32/38, bold) on a wide screen and `hero-bold` (28/36) below `breakpoint-sm`. The one hero figure of a page (the staff dashboard's "14", a member's balance) is `heading-3` (40/48).
- **Every number that can be compared uses tabular figures** (`font-variant-numeric: tabular-nums`): figure values, amounts, counts, dates and numeric table cells, pagination. Check in the browser that DM Sans as loaded really switches glyphs (measure two strings such as "1111" and "8888": equal widths). If the lint or the preset has no class for it, add one properly (preset, class list, lint allow-list, DESIGN.md), do not write an arbitrary value.
- Numeric table columns align to the end; their headers too.

### 2. Fills, not outlines ("no boxes in boxes")
- **Figure tiles (StatCard, card variant): no border.** Fill `bg-subtle`, radius `radius-xl`, 24 padding. No shadow.
- **A surface with an edge never holds another surface with an edge.** Inside a card, items are fill tiles (`bg-subtle`, no border, `radius-lg`), or plain rows divided by hairlines. Fix "Queues" on the staff dashboard and write the rule into `specs/card.md` and `specs/patterns-overview.md` with a Don't; add a checker rule if it can be detected from the source (with its tests), otherwise say why not.
- **Page-level cards (a table's card, a chart's card): white, a `border-default` hairline, radius `radius-xl`, no shadow.** They are the page's main objects, so they keep the one edge.
- **Shadows are for things that float** (menus, popovers, modals, toasts). Nothing resting on the page has one: remove the shadow from the person's chip and anything else at rest.

### 3. One icon treatment for figures
- Remove the round two-tone disc from figure tiles. The icon is a 20px **outline** icon in `icon-default`, on the same line as the label, before it, 8 apart. Label `caption-medium` `text-secondary`; the figure under it, 8 below; any comparison line ("12 vs last week") under the figure in `caption-regular`.
- The same on phones (the compact layout from G1 stays: nothing gets taller).

### 4. Colour with a job
- Brand tint (`bg-primary-subtle`) is allowed for exactly: the selected menu item, **one hero block per page**, selected rows and chips, and information notices. Never for an ordinary card.
- The hero block on the staff dashboard ("Cases waiting for you"): fill `bg-primary-subtle`, **no border**, radius `radius-xl`, the figure `heading-3`, the one filled button of the page at its end. If this is a component (a StatCard variant or a banner), fix it there.
- Status keeps a word with a dot. **Badges become pills** (`radius-full`); padding, type and colours as they are. Update the Badge spec, md, fixtures and tests.

### 5. Tables: crisp and dense
- **No fill band in the header.** Header cells: `caption-medium`, `text-secondary`, a `border-default` hairline under the header row; header row 48 tall. Body rows stay 56 (default density) with hairlines between rows; the last row has none.
- Row hover: `bg-subtle` across the whole row.
- **The first-column reference is a link without a resting underline**: `caption-medium`, `text-link`; underline on hover and on keyboard focus. Check `specs/link.md`: use the variant that already allows this (a link that stands alone in a cell, not in running text); if none does, add it properly and say so.
- **Row actions show where the work is.** A row that needs the officer's action (Pending, Changes requested) has an `outline` `sm` Button "Review"; every other row has a `ghost` `sm` Button "View". Same place, same width column, end-aligned. Write this as the list-page rule (replacing "one labelled ghost button on every row") with a good example and a Don't ("The same loud button on every row").
- The toolbar stays as G1 left it.

### 6. Top bar
- The search in the top bar is a quiet field: fill `bg-subtle`, no border at rest, the border and ring only on hover and focus, radius `radius-md`, same height.
- The person's chip: fill `bg-subtle`, no border, no shadow, pill.
- Nothing else changes in the shell.

## Not in this step (do not touch)
Buttons, form fields, the spacing rhythm, the shell's structure, focus rings, the patterns' content beyond the three pages, motion. They are the next steps and the owner will see this one first.

## Prove it on three real pages
`/screens/list-page/staff-queue`, `/screens/dashboard/staff`, `/screens/dashboard/employer`. On each: one hero (or none), one filled button, figures that lead, no box inside a box, a crisp table. On the employer dashboard also fix what G1 left: the chart card's title sits about 7px above the table title beside it (the two title rows must share a line), and "View as table" sits on the title's row at its end, not under it.

Then open **every** page that uses StatCard, Table, Badge, Card and TopBar (grep) at 1440 and look for anything the new look breaks (a badge that no longer fits, a table without its band that loses its header, a card that now holds an edged card). Fix in the component, or list it.

## House rules
- The dev server is already running at http://localhost:3310 and the owner is watching it: use it; never start, stop or restart a server; no `npm run build`, `verify` or `check:export`. It restarts itself when it runs low on memory: wait and rerun. Browser tests with `VERIFY_BASE=http://localhost:3310` and `--jobs 1`.
- You are the only agent running; keep the machine light: one browser at a time.
- Tokens and preset classes only. A new token only if truly missing: add nothing to `tokens/tokens.json`; list it as a gap.
- No commit, push or deploy. Git: `/Library/Developer/CommandLineTools/usr/bin/git`. No Figma, no Mobbin, no secrets or environment values on a command line.
- Docs pages are production: no "new", "draft", "proposed" wording.

## Checks, in `docs/`
`npx tsc --noEmit -p .`; `npm run specs` and `npm run specs -- --check`; `check:tokens`; `check:contrast` (every new pair: secondary text on `bg-subtle`, link on white and on the hover fill, badge text, in both themes); `check:docs`; `lint:usage` on what you changed; `rssb check` on the examples; `test:lint-usage`; `test:checker`; `test:components -- --only` for stat-card, table, table-toolbar, badge, card, top-bar, link, list-page, dashboard, screens, preview-centre and site.

## Report
- The six decisions: for each, what you changed and where, and anything you had to decide.
- Before and after, side by side: save `docs/_review/g2-look/<page>-1440-{light,dark}.png` and `-390-light.png` for the three pages; say honestly what still looks weak in each.
- Tabular figures: the two measured widths.
- Every page where the new look broke something, and what you did.
- Which finished Figma documentation pages change (Badge certainly) so they can be re-sent.
- Commands and results; gaps; anything not done.
