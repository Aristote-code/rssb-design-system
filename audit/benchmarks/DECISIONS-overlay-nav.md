# Decisions for builders: overlay and navigation (wave C3)

What to build for Dialog, Accordion, Pagination, Table, SideNav and Breadcrumbs. Each decision overrides the matching line of its brief in `audit/briefs/` where they differ; everything a decision does not mention stays as the brief says. Evidence for each decision is in the benchmark file named in brackets (`audit/benchmarks/<file>.md`, section number). Visual values stay RSSB's (tokens in `tokens/tokens.json`, rules in `DESIGN.md`); these decisions change behaviour and structure.

`MISSING:` = a token proposed in `audit/briefs/README-display-overlay.md` §6 and not yet approved (see E2).

## Cross-cutting

- **D-X1 Stacking order (fixes README §6.2).** `z-sticky` 10 (sticky table header and first column, top bar), `z-overlay` 40 (scrim, Dialog, sheet, SideNav drawer), `z-popover` 50 (menus, Select lists, tooltips), `z-toast` 60. The README's `z-popover` 30 < `z-overlay` 40 would draw a Select opened inside a Dialog underneath the Dialog. [dialog §6]
- **D-X2 Breakpoints.** `breakpoint-sm` 640: Dialog → bottom sheet, Pagination → compact, Breadcrumbs → parent link. `breakpoint-md` 768: Table `stack` / `scroll`. `breakpoint-lg` 1024: SideNav panel ↔ drawer. No component switches to a rail automatically. [side-navigation §3, §6]
- **D-X3 Scrim.** `MISSING: bg-scrim` as README §3 (light neutral-900 at 50 %, dark black at 70 %); used by Dialog, the sheet and the SideNav drawer only. [dialog §6]
- **D-X4 Tokens to drop.** `accordion-indicator` (32) is no longer needed (D-A1). [accordion §6]
- **D-X5 Usage note.** `icon-24`: remove "dialog close" from its note; the dialog close is Button `md` (20 icon). [dialog §5]

## Dialog (`docs/registry/ui/dialog.tsx`; brief `audit/briefs/modal.md`)

- **D-D1 Desktop (≥ 640).** Centred, `bg-raised`, `shadow-float`, `radius-xl`, padding `space-32`, gap `space-24`; widths `MISSING: dialog-sm-width` 440 / `dialog-md-width` 576 / `dialog-lg-width` 640; max height viewport − `space-32` × 2; header and footer fixed, body scrolls. [dialog §3]
- **D-D2 Footer order.** Footer end-aligned, Button `md`, gap `space-8`. DOM order = visual order: safe / secondary action first, primary or destructive last (right). [dialog §2, §3]
- **D-D3 Mobile (< 640) = bottom sheet.** Full width, anchored to the bottom, top corners `radius-xl`, padding `space-24`, grows to viewport − `space-32` then the body scrolls; footer buttons stack full width at Button `lg`, in DOM order (primary at the bottom). No drag handle. Slide up over `duration-fast`; opacity only under reduced motion. [dialog §3, §5]
- **D-D4 Close.** `dialog`: Button `ghost` `iconOnly` `size="md"` with `close`, `aria-label` "Close", top-right inside the padding; the title row reserves its width. `alertdialog`: no close button. [dialog §5]
- **D-D5 Dismissal.** Esc closes `dialog`; on `alertdialog` Esc = the safe choice. Scrim click closes a `dialog` only when it has no form fields; a dialog with fields ignores scrim clicks, and Esc on a dirty form asks "Discard changes?". `dismissible={false}` while an action is running. [dialog §3]
- **D-D6 When to use.** Confirmations, short tasks the person started, blocking decisions. Registration, claims with attachments and payments are pages, not dialogs. No dialog on top of a dialog. Keep the page behind hidden from assistive tech (Radix `aria-hidden` on siblings; never remove it). [dialog §3]
- **D-D7 Clarity popup** (`align="center"` + media): only for a notice that asks a decision, always two labelled choices ("Not now" / "Turn on reminders"); never a single "Got it", never for destructive actions. [dialog §4]

## Accordion (`docs/registry/ui/accordion.tsx`; brief `audit/briefs/accordion.md`)

- **D-A1 Indicator.** `chevron-down`, `icon-20`, `icon-strong`, at the end of the trigger row, top-aligned to the first line, rotates 180° on open (`duration-fast`, none under reduced motion). No filled disc, no plus / minus. [accordion §3, §5]
- **D-A2 Trigger.** The whole row is the `<button>` inside the heading (`headingLevel` default 3); padding `space-16` top / bottom, `space-24` start (`space-16` below 640), `space-16` end; min height 56; titles wrap; `content-accent` both states. Hover `bg-subtle`; open row `bg-primary-subtle` (separated variant only). [accordion §3, §4]
- **D-A3 Open behaviour.** `type` default `"multiple"`. With four or more items, a ghost Button `sm` above the list toggles "Show all sections" / "Hide all sections". `type="single"` remains for short mutually exclusive sets. [accordion §3, §5]
- **D-A4 Variants.** `variant="separated"` (default: bordered `radius-lg` boxes, gap `space-8`) and `variant="flush"` (dividers only, no box, no radius, no open tint) for use inside a Card, Dialog or sheet. [accordion §3]
- **D-A5 Findability.** Closed content uses `hidden="until-found"` where supported; never put the only copy of required information in an accordion. [accordion §3]

## Pagination (`docs/registry/ui/pagination.tsx`; brief `audit/briefs/pagination.md`)

- **D-P1 Links.** Items are `<a href>` from `getHref` by default; `onPageChange` buttons only for client-side lists. Dependency (not a design question): product lists must accept `?page=`. [pagination §5]
- **D-P2 Full layout.** "Previous" · first … siblings · current · siblings … last · "Next"; `siblingCount` 1; at most 7 numbered slots; ellipsis `aria-hidden`, not focusable. Current page: `bg-primary-subtle`, `text-link`, `caption-bold`, `aria-current="page"`. [pagination §3]
- **D-P3 Words everywhere.** Previous and Next always show their label with `arrow-left` / `arrow-right`; no icon-only arrows in any layout. [pagination §3, §4]
- **D-P4 Compact (< 640).** "Previous" · "Page 3 of 10" · "Next"; when it does not fit on one line, "Page 3 of 10" wraps onto its own line above the two buttons. [pagination §3]
- **D-P5 Bounds.** On the first page Previous is shown disabled (not a link, `aria-disabled`), on the last page Next likewise. [pagination §3]
- **D-P6 Scope.** Range text ("Showing 21–30 of 238 claims") and rows-per-page belong to the Table footer (D-T7), not to Pagination. Member statements and contribution history use period navigation (year, month) instead of page numbers. [pagination §3]

## Table (`docs/registry/ui/table.tsx`; brief `audit/briefs/table.md`)

- **D-T1 Density.** `comfortable` min row 56 (`MISSING: table-row-comfortable-height`), cell padding `space-16` / `space-8`; `compact` min row 44 (`MISSING: table-row-compact-height`), `space-12` / `space-4`. Header row same height as body rows. [table §3, §5]
- **D-T2 Small screens (< 768).** `responsive` default follows density: `comfortable` → `stack`, `compact` → `scroll`. Stack: one card per row, the primary cell is the title link stretched over the card with a `chevron-right`, status Badge top right, amount right-aligned, other columns as `<dl>` pairs; `hideInStack` on `TableHead` removes a column from the card. Scroll: `<div role="region" aria-labelledby={captionId} tabindex="0">`, first column sticky. [table §3, §5]
- **D-T3 Row actions.** The record link in the primary cell is the main action (no whole-row click on desktop). Then at most one visible labelled ghost Button `sm` ("Pay", "View") and a `more` icon Button (`aria-label` "More actions for claim CLM-0142") opening a menu with the rest; delete lives in the menu and confirms in an `alertdialog`. No eye / pencil / trash icon trio, no red icons in rows. Depends on the Dropdown menu brief (`audit/briefs/dropdown-menu.md`). [table §3, §4]
- **D-T4 Selection.** Checkbox column; with ≥ 1 selected, a bar replaces the toolbar ("3 claims selected", bulk actions, Clear) announced in `role="status"`; row actions are disabled while rows are selected. [table §3]
- **D-T5 Cells.** Numbers right-aligned, tabular figures, unit in the header; money direction by sign ("+", "−"), colour optional; status as Badge words; empty cell "—" with `aria-label="None"`. [table §3]
- **D-T6 Header.** `bg-subtle`, `caption-bold`, `text-secondary`, sentence case; sortable headers per the APG sortable table with `aria-sort` and an announcement. No zebra. [table §3]
- **D-T7 Footer pattern.** Summary text left, Pagination right; `compact` tables add a "Rows per page" Select (10 / 25 / 50) beside the summary. [table §3; pagination §3]
- **D-T8 Out of v1.** Grouped rows, tree rows, inline editing. [table §3]

## SideNav (`docs/registry/ui/side-nav.tsx`; brief `audit/briefs/side-navigation.md`)

- **D-S1 Desktop (≥ 1024).** Always-visible floating panel: inset `space-16` from the window edge on `bg-page`, `bg-surface`, `radius-lg`, `border-default`, width `MISSING: sidenav-width` 272; sticky, viewport-tall minus the insets; the item list scrolls inside, the footer stays visible. [side-navigation §3, §5]
- **D-S2 Below 1024 = modal drawer.** A `SideNavTrigger` in the top bar: Button with the `menu` icon and the visible word "Menu", `aria-expanded`, `aria-controls`. The drawer slides in from the left over `bg-scrim`, flush (no inset, no radius), width 272 capped at 100 vw − `space-48`; focus trap, Esc / scrim / following a link closes it; focus returns to the trigger. `mode: "auto" | "panel" | "drawer"`, `auto` = panel ≥ 1024, drawer below. No automatic rail. [side-navigation §3]
- **D-S3 Collapse.** `collapsible` default `false` (member products). Officer tools may enable it: a "Collapse menu" / "Expand menu" control in the footer, collapsed width `MISSING: sidenav-collapsed-width` 80, icons only with a tooltip each and the label as the accessible name; remembered per user. [side-navigation §3]
- **D-S4 Items.** `icon-20` + label `content-regular`, min height 48, `radius-md`, labels wrap. Current: `bg-primary-subtle` + `text-link` (label and icon) + `aria-current="page"`; hover `bg-subtle`. [side-navigation §3]
- **D-S5 Content.** No search field in the nav (global search is a top-bar job). No generic "Menu" label; section labels only for two or more real groups. Settings and account in the footer. Flat list in v1. [side-navigation §3, §4]
- **D-S6 Counts.** Badge `primary` `sm` by default (`countTone="primary"`); `countTone="error"` only for overdue or failed items. The count is part of the link name ("Claims, 1 new"). [side-navigation §3, §4]

## Breadcrumbs (`docs/registry/ui/breadcrumbs.tsx`; brief `audit/briefs/breadcrumbs.md`)

- **D-B1 Structure.** `nav aria-label="Breadcrumb"` › `ol`; ancestors are links; last item = current page, plain text, `aria-current="page"`; directly above the page title; not on top-level pages. [breadcrumbs §3]
- **D-B2 First item.** Products with a SideNav start at the section ("Claims › CLM-2026-0142 › Attachments"); public pages without one start with "Home". [breadcrumbs §5]
- **D-B3 Style.** Ancestors `text-link`, **underlined at rest**, hover `text-link-hover`; current `text-primary`, same weight; `caption-medium`; separator `chevron-right` `icon-16` `icon-default` `aria-hidden`; gap `space-8`; no leading icons (remove the `icon` prop). [breadcrumbs §3, §4]
- **D-B4 Long trails.** Wrap, never truncate on desktop; more than `maxItems` (4): first, "…" Button opening a menu of the hidden levels, parent, current. [breadcrumbs §3]
- **D-B5 Mobile (< 640).** One link: `arrow-left` `icon-16` + the parent's title (never "Back"). [breadcrumbs §3]
- **D-B6 Not for steps.** Progress through a process uses a Stepper; add a bad example to `specs/breadcrumbs.md`. [breadcrumbs §3, §4]

## README §7 questions in scope, resolved

| README §7 | Answer | Decision |
|---|---|---|
| Q10 Dialog close `sm` or `md`; bottom sheet on mobile | `md`; yes | D-D4, D-D3 |
| Q11 Accordion discs or chevron | chevron | D-A1 |
| Q12 Pagination as URL links | yes | D-P1 |
| Q13 Table 56 / 44 or 70; scroll or stack | 56 / 44; stack for comfortable, scroll for compact | D-T1, D-T2 |
| Q14 SideNav floating or flush; search in nav | floating ≥ 1024, flush drawer; no search | D-S1, D-S2, D-S5 |
| Q15 Breadcrumbs without "Home" | yes in products, "Home" on public pages | D-B2 |
| Q16 Missing tokens | approve with D-X1 (z order changed), D-X4 (drop `accordion-indicator`) | E2 |

## Escalations (need the design owner or product lead)

- **E1 Bottom navigation for member mobile products (scope).** Finance apps put four or five primary destinations in a labelled bottom bar on phones (Lloyds; Coinbase Android keeps primary items in the bottom bar and uses the drawer for secondary ones), and NN/g's study shows hidden navigation is found less. A `BottomNav` would be a new component, which this wave cannot add. Until decided, D-S2's drawer with a labelled "Menu" trigger is the standard. Question: add `BottomNav` in a later wave for member products with ≤ 5 destinations? [side-navigation §3]
- **E2 Token approval (owner of `tokens.json`).** Approve, as `PROPOSALS.md` entries: `bg-scrim`; `dialog-sm/md/lg-width` 440 / 576 / 640; `table-row-comfortable-height` 56, `table-row-compact-height` 44; `sidenav-width` 272, `sidenav-collapsed-width` 80; `breakpoint-sm/md/lg` 640 / 768 / 1024; `z-sticky` 10, `z-overlay` 40, `z-popover` 50, `z-toast` 60 (order changed from the README); `logo-height` 40. Drop `accordion-indicator`. Update the `icon-24` note (D-X5).

Nothing else is escalated: every other choice in these six briefs is decided above from evidence.
