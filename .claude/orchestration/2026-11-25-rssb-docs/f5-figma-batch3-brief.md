# F5: Figma documentation pages, batch 3 (search-field, combobox, date-picker, amount-input, phone-input)

Five more component pages, to the standard of the ten that are done (button, input, checkbox, badge, alert, button-group, select, radio, switch, textarea). Batch 2 arrived far cleaner than batch 1 because it followed the lessons below; this batch must do better still.

## Read first, in this order
1. `AGENTS.md`.
2. `f4-figma-batch2-brief.md` (same folder) and everything IT tells you to read. All of it applies to this batch unchanged; only the component list differs.
3. The batch 2 audits, as a further checklist of mistakes not to repeat: `f4-audit-buttongroup-switch-textarea.md`, `f4-audit-select-radio.md`.
4. The finished modules closest to yours as patterns: `docs/app/figma/_components/input.tsx`, `select.tsx` (field with an open list, shown as a still picture built from the component's exported classes), `textarea.tsx`.

## What to build
`docs/app/figma/_components/<id>.tsx` (plus `<id>-donts.tsx` and other small files where needed) for `search-field`, `combobox`, `date-picker`, `amount-input`, `phone-input`; registered in `MODULES`. Hero illustrations already exist (`docs/public/figma/<id>-hero.svg`): never create, edit or delete them or `docs/scripts/figma-art.mjs`.

## Rules added since the batch 2 brief (binding)
- **Defaults:** a prop whose spec default is null shows "not set" (add a few plain words where it helps); only an inherited true/false HTML attribute (disabled, required, read-only) shows "false". The shared template does this: do not override it.
- **"None (transparent)"** and **"No token"** are written exactly so; the shared code does it.
- **A measurement that is a sum or a difference of tokens names every token** ("border-width + space-4", "width − height").
- **A statement about size or spacing must be true at every size and on touch screens**, or say when it holds ("at medium…", "12px above and below on touch screens").
- **A component's open layer** (a list, a calendar, a menu) that opens over the whole page is shown as a still picture built from the component's own exported classes, labelled plainly as open; measure it against the component (width, minimum width, offset).
- **An example obeys every rule on its own page**: option order as the rules say, required/optional marks, no pre-chosen answer where the rules forbid it, a reason on every disabled example that fits its state.
- **A Don't's text describes only mistakes its code really makes.** Read the bad example's code before you write its sentence.
- **Other records** (a second claim, a complaint, an appeal, an invoice) go into `_lib/samples.ts` with their own reference and date; never reuse another record's date.
- **A fault in a docs example, an md or the spec generator is fixed there**, then the page; list every such fix in your report.
- **`ref` is left out** of every Properties frame (developer-only). 
- Dates in full with the year; phone numbers and amounts in the formats the md and DESIGN.md use (these components are about formats: get every sample value from the md or the docs examples, never from memory).
- Then audit your own five pages against component, spec, tokens and md, and list what you corrected. An independent audit follows.

## Checks and report
Exactly as `f4-figma-batch2-brief.md` says. Also: if a shared-code change alters any of the ten finished pages, re-export those into their normal `figma/<id>/` folders and tell me exactly which pages and frames changed (text, not just pixels), because they must be re-sent to Figma.
