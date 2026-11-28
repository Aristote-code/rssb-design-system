# T24 — Drawer redo (user: "you did it without enough attention… make sure it looks better")

## References (local, gitignored, in `reference/user-drawer/`)
- `hc-drawer.png`: the user's Figma (Health Connect, node 5245:5909), **the preferred approach**. Floating inset panel (≈8–12 from the screen edges, all corners rounded, `shadow-float`) over a blurred/dimmed page.
  - **Header:** a round icon shell (tinted outer + icon, same family as our Modal 64/32 shell, scaled for a drawer, e.g. 48/24 or 40/20 — measure and decide), **title** ("Appointment detail") and a **one-line description** of what the drawer is for, under the title; close X top-right; divider under the header.
  - **Body:** detail rows of icon (16, linear, `text-icon-secondary`), label (muted) and value (primary), in two aligned columns. Values may hold an Avatar plus name. A long text block (Message, Note) sits under its labelled row, with a divider.
  - **Footer:** a divider, then the actions at the end.
- `18.png`, `19.png`, `20.png`: a Wise **Filters** drawer.
  - Sections each with a small heading and a rule: Date has preset chips (Last month / Last quarter / Last year), From and To date fields that open a calendar popover inside the drawer, and a clear X once set.
  - Recipients: an Avatar list with checkboxes and "View all".
  - Type: chips.
  - Top: a switch row ("Show hidden transactions").
  - Sticky footer: Clear all (secondary) and Apply (primary), equal halves.
- Also measure `reference/untitledui/components-drawers/catalogue/` (10 filters, 11/12 advanced filters, 15 project details, 13 file upload, 18 notifications, 19 order summary) and `reference/alignui/ui-drawer`. Follow them where the user's refs are silent.

## Do
1. **Rework `docs/registry/ui/drawer.tsx` to the reference look.**
   - **Panel:** floating inset panel at sm+ with all corners rounded (radius-xl like Modal, smoothing applies). It stays full height minus the inset, and still slides from the end edge. On phones it is a full-height sheet or bottom sheet: pick the better one per the refs and report.
   - **Widths:** sm 400 / md 480 / lg 560 (check what tokens exist; report proposals).
   - **Header:** add an optional `icon` + `iconTone` header (reuse Modal's icon-shell styling so they match), title, and description under it.
   - **Dividers:** under the header and above the footer, with the body scrolling between them. This matches the Modal decision the user loved.
   - **Close button:** consistent with Modal (end/top 16).
   - **Footer:** at the end, with an option for equal-halves full width (filters) like Modal md/lg.
   - Keep the API backward compatible where possible; list changes.
2. **New composition parts** (in drawer.tsx or reuse DescriptionList if it fits — decide and report):
   - A **detail list** pattern: icon + label + value rows, the long-text row, the Avatar value.
   - A **filter section** pattern: a heading + rule + content.
   Prefer reusing DescriptionList, Tag/chips (Tag or SegmentedControl? use the correct existing component for toggle chips; RSSB-GAP if none), Checkbox, Switch, Date picker, Avatar.
3. **Rewrite the examples to RSSB scenarios.** Every example gets the icon + title + description header, as the user asked.
   - **Claim detail** (hero, like the Figma): member, claim type, amount, submitted date, status Badge, assigned officer Avatar, a message and a note block. Footer: Reject / Approve.
   - **Filters** (Wise pattern):
     - a "Show closed claims" switch
     - Date presets + From/To date pickers
     - Status chips
     - an Officer list with checkboxes + "View all"
     - Province select
     - sticky Clear all / Apply
     - an active-filter count in Apply ("Apply (3)")
   - **Employee detail**, **Edit form** (form inside a drawer, with unsaved changes), **Notifications** list, **Upload documents**, **Busy/loading**, **Scrolling long content**, **Translated (rw/fr)**, **No footer**, **From a table row**.
   - Keep all existing behaviours (unsaved guard, hide-close, busy).
4. **Docs and tests.** Update `specs/drawer.md` (rules: when drawer vs modal, header icon + description, detail rows, filters pattern, footer layouts; ≥4 good, ≥2 bad), spec-meta, the generated spec, the DESIGN.md drawer lines in place, fixtures and `drawer.test.mjs` (inset + radius at 1440, sheet at 390, dividers, header icon a11y = decorative, footer halves, focus trap, scroll between dividers, date popover inside the drawer works, Escape closes the popover before the drawer). Run the tests of components that use Drawer.

## Rules
- ONLY builder (user's Mac): start after T22 has finished. One dev server on port 3385 (`NEXT_DIST_DIR=.next-drawer`), `--jobs 1`, minimal browser runs; clean up server/tsconfig/dist. Leave 3310 alone.
- Preset classes only; lint:usage clean; no new tokens without PROPOSALS + report.
- The references are taste only; draw our own, never copy the brand.
- Report: before/after screenshots (1440 light/dark hero + filters with the calendar open, 390 phone) in `docs/_review/t24-drawer/`, API changes, gaps, tests, open questions.

## Added (overnight gap analysis)
- **Bottom sheet on phones:** below `sm`, the drawer becomes a bottom sheet (drag handle, max height ~90vh, rounded top, safe-area padding), used for mobile pickers, filters and confirmations. Add a `placement="bottom"` (or automatic on phones). Decide, test at 390 and report.
