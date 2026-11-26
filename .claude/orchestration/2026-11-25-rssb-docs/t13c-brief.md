# T13c — canonical choice controls and menu

Quality over speed: the user said "don't rush, I need it done perfectly". You cannot ask the user questions: decide, and report decisions.

## Why
The user reviewed the built components and found them wordy and non-canonical. Their example was a checkbox group with "(optional)" markers and the word "or" printed before an exclusive "None of these" option. Their words: "I feel like there is a more canonical way… I want things to have stability… more canonical, not in a way of documentation only, but also in a way that it's presented and it looks… when you're doing components, make sure you do them in a canonical way. Not just the way it was implemented in our designs… I want a more balanced way."

Decisions already made by the user (apply them, do not reopen them):
- Hint and error sit below the field; the error replaces the hint, in red with the 16px `status-error` icon. T13a already built this in `docs/registry/ui/field.tsx`: build on it.
- Only optional fields are marked, with "(Optional)" after the label (weight 400, `text-muted`). Required fields have no marker.
- Icons: linear inside controls (Checkbox, Radio, Switch, menu items); bulk (`variant="bulk"`, indigo) only for standalone icons.
- Start from how AlignUI v1.2 and Untitled UI present each component (anatomy, density, wording) and depart only with a clear reason (accessibility, Kinyarwanda/French text growth). Behaviour and accessibility still follow WAI-ARIA APG.

## Read first (all under `/Users/ariga/Documents/rb-design-system/`)
- `AGENTS.md`, `DESIGN.md` (Forms section, as rewritten by T13a), `tokens/tokens.json`, `docs/registry/tailwind/rssb-classes.json` (the only classes you may use).
- `docs/registry/ui/field.tsx`, `specs/field.md` (the T13a anatomy), and `docs/_review/t13a/compare-alignui-untitled-rssb.png`.
- Your components' source, page, `_examples/`, fixtures, spec-meta, `specs/<id>.md`, tests.

## Measure the references first — from the LOCAL extracts only
Do NOT open alignui.com or untitledui.com. Both sites are extracted on this machine (user's instruction). Read `reference/README.md`, then:
- AlignUI: `reference/alignui/INDEX.md` (RSSB lookup table) → `ui-checkbox`, `ui-radio`, `ui-switch`, `ui-dropdown`, `ui-label`, `ui-hint` folders; each `catalogue/` has `content.md`, per example `.light-1440.png`, `.light-390.png`, `.open-1440.png`, `.tsx.txt`, `.anatomy.json` (sizes, gaps, styles, hover/focus deltas, SVG box parts), and `source/*.tsx.txt`. MIT starter code in `reference/alignui/source/`.
- Untitled UI: `reference/untitledui/INDEX.md` → `components-checkboxes`, `components-radio-buttons` / radio groups, `components-toggles`, `components-dropdowns` (check INDEX for exact folder names); same catalogue shape plus `.dark-1440.png`. Some examples are Pro (no code) — use their screenshots and anatomy. MIT source in `reference/untitledui/source/`.
Only if a needed page is missing from the index may you go live, and say so in the report.
Record per component: control size at each size, label size/weight, description (sub-text) size/colour, gap control→label, gap label→description, gap between options in a group, group label (legend) style and gap to first option, how "card"/bordered options look, checked/indeterminate/disabled look, focus ring, and for menus: item height, padding, icon size, separator, group heading, shortcut text, destructive item, check/radio items, max height. Write `docs/_review/t13c/measurements.md` citing the reference file each number came from; copy the few reference images you compare against into `docs/_review/t13c/reference/`.

## What to change
Make each component and its page look canonical and quiet. Specifically:
1. **Less text on controls.** Remove the printed word "or" before an exclusive option; an exclusive option is just the last option (a divider above it is acceptable if one reference does that; otherwise nothing). Remove the `or` word from `FieldTextProvider`/translations if nothing else uses it. Remove any visible "(required)" or decorative helper words; keep only label, optional description, and the one message under the group.
2. **Anatomy and spacing** to the measured references, on RSSB tokens: control → label gap, label → description, option spacing, legend → first option, group message under the last option. Descriptions: `text-muted`, regular. Sizes sm/md keep their current control sizes unless the measurement shows a clear mismatch (report it).
3. **Legend hierarchy** (T13a carry-over): a `Fieldset` legend for a group of choice options reads as a field label (same style as `FieldLabel`). A `Fieldset` that groups several labelled text fields (like "Next of kin" with Full name + Phone number) currently looks identical to the inner labels — give it a clear but quiet hierarchy following the references (e.g. a heavier/larger legend or a section style). Decide, implement it in `field.tsx` (you own `Fieldset` for this task), test it, and show before/after.
4. **Required checkbox group** (T13a carry-over): there is no screen-reader "required" signal now. Choose the standard approach (e.g. a visually hidden "required" in the legend's accessible name only, or `aria-required` where valid) and implement it, so SR users still hear it while sighted users see no marker.
5. **Switch**: canonical row — label (and optional description) beside the switch, no state words printed next to it ("On/Off") unless a reference shows it as standard; check the label side and alignment against the references.
6. **Dropdown menu**: item anatomy to the references (height, padding, 16px linear icons, group heading, separator, shortcut, destructive item, checkbox/radio items). Keep current API unless a change is needed; report any API change.
7. **Docs pages**: each example stays its own titled live block (Preview/Code), the "On this page" rail and markdown twins still list them. Trim wordy example copy; keep the Untitled-style quantity of examples. Rewrite examples that showed the removed patterns. No FAQ, no draft/proposal/Figma/audit wording.
8. Update spec-meta, `specs/<id>.md` (good and bad examples), `DESIGN.md` Forms lines that mention the changed rules (stay ≤250 lines), and tests to the new anatomy (gaps, legend, no "or", SR required, keyboard per APG unchanged).

## Split between two workers
- **Worker A**: Checkbox, Radio, `Fieldset` legend (items 1–4) — files `checkbox.tsx`, `radio.tsx`, `field.tsx` (Fieldset/legend only), their pages, examples, fixtures, spec-meta, specs, tests, DESIGN.md Forms lines.
- **Worker B**: Switch and Dropdown menu (items 5–6) — `switch.tsx`, `dropdown-menu.tsx`, their pages, examples, fixtures, spec-meta, specs, tests. Do NOT touch `field.tsx` or DESIGN.md; list needed DESIGN.md wording in your report.
Never edit the other worker's files.

## Rules
- Preset classes only; icons only via `<Icon name>`; `npm run lint:usage` clean on your files.
- Do not edit tokens.json, the preset, Button/Icon/Input sources, docs chrome, or shared scripts. If you need a token or shared change, list it (name, value, reason).
- **Concurrency**: the other worker runs at the same time. Run your OWN dev server on your own port and dist dir: worker A `PORT 3341`, `NEXT_DIST_DIR=.next-t13c-a`; worker B `PORT 3342`, `NEXT_DIST_DIR=.next-t13c-b` (start with `cd docs && NEXT_DIST_DIR=… npx next dev -p <port>` in the background; stop it at the end and remove any line it adds to `docs/tsconfig.json`). Never stop or restart port 3310. Use `VERIFY_BASE=http://localhost:<port>`. Scratch files prefixed `t13c-a-` / `t13c-b-`.
- Checks you run: `npm run test:components -- --only <id>` (with `AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`), `npm run lint:usage -- "app/components/<id>/**/*.tsx"`, `npm run specs`, `npm run specs -- --check`, `npm run check:contrast`, `npm run check:docs`, `npm run test:lint-usage`. Worker A also runs `field` and `input` tests (Fieldset is shared). Do NOT run the full `npm run verify` or `npm run build`; the boss runs it after both finish.
- Any Kinyarwanda/French you write: list it for native review.

## Evidence (in `docs/_review/t13c/`)
- `reference/` captures and `measurements.md` (table: AlignUI | Untitled | RSSB before | RSSB after).
- `before/` and `after/` shots of every changed example, light and dark, 1280 and 390.
- One side-by-side comparison image per component (AlignUI | Untitled | RSSB after), like T13a's `compare-alignui-untitled-rssb.png`.

## Report
Files touched; what changed per component (before → after, with numbers); decisions and why; API changes; tests changed; exact check commands and results; screenshot paths; open questions; text for native review.
