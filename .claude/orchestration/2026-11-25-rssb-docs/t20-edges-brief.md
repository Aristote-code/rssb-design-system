# T20 — one light edge for every control (user decision)

User (2026-11-28, screenshot of the Top bar search field beside the User chip): "the contrast being used throughout the stroke is different… on a lot of different components… please fix it around everything."

Audit: three edge greys — `border-default` neutral-200 (cards, tables, dividers, menus, modals), `border-soft` neutral-300 (Button outline/destructive, User chip), `border-strong` neutral-500 (fields: input, textarea, select, search, OTP, date picker, file upload; checkbox, radio, switch track?, segmented control, tag, top bar…). The user was offered: one medium edge / light edge like Untitled / dark edge for all — and **chose "Light edge like Untitled"**: every control uses the Button's light edge (`border-soft`, neutral-300 light / neutral-600 dark), as AlignUI and Untitled do. They accept that the resting edge is below 3:1.

## Do
1. Every interactive control's **resting** edge becomes `border-soft`: Field box (Input, Textarea, Select, Search field, OTP cells, Date picker trigger, File upload drop zone), Checkbox and Radio boxes (unchecked), Segmented control track/tiles, Tag, Switch (if it has an edge), Top bar controls, Dropdown trigger fields, anything else using `border-strong` as a control edge (grep `docs/registry/ui`). Keep hover/focus/error/checked states as they are (hover `border-primary` or the existing hover, focus ring + `border-primary`, error `border-error`, checked fills) — those carry the strong signal now. Cards/panels stay `border-default`; a link card's hover keeps a visible step (use `border-strong` there only as a hover state, or the existing approach — report).
2. Add `shadow-control` to field boxes if the Button outline has it, so fields and buttons read as one family (check AlignUI/Untitled input shadow in the local anatomy files first; follow them).
3. Rules: update DESIGN.md (the Colour role table row "Edges that identify a control (input, checkbox)… border-strong", the bullet "inputs, selects, checkboxes and radios use border-strong… Never give a field a soft edge", and the Focus/accessibility line about 3:1 edges) to the new decision, edited in place; update token usage notes in `tokens/tokens.json` for `border-strong`, `border-soft` (the design owner has approved this via the user's decision; only usage notes, no value changes); update `check:contrast` rules so the soft control edge is treated like the Button's (visible, not 3:1) — keep checking text, focus rings and error edges at their targets.
4. Update every affected component's colours table, tests (they assert edge colours), specs md and spec-meta wording; regenerate specs. Record the decision in `audit/benchmarks/` or the plan only — never on docs pages.

## Rules
- ONLY builder running (user's Mac): one dev server (port 3381, `NEXT_DIST_DIR=.next-edges`), `--jobs 1`, minimal browser runs; stop server/remove tsconfig line/delete dist dir at the end. Local references only.
- Checks: tests of every component you touched (`--only a,b,c --jobs 1`), `check:contrast`, `specs --check`, `check:docs`, `test:lint-usage`, `qa:sweep` on 3 sample pages.

## Report
Components changed, rule/note edits, contrast-check change, test results, before/after screenshot of Top bar search + chip and of a form.
