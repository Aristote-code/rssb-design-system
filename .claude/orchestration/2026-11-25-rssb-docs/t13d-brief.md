# T13d — group hint under the question

Quality over speed. You cannot ask the user questions: decide, and report decisions.

## Decision (made; implement it)
The user asked the boss to pick the best placement after benchmarking ClickUp and Notion. Evidence:
- **ClickUp** "Use List Template" (Mobbin): the group's description sits directly under its title ("Tasks" / "Customize task properties that you want to include below."), above the checkboxes.
- **Untitled UI** (local `reference/untitledui/`, see `docs/_review/t13c/fieldset-compare-untitled-rssb-before-after.png`): "In-app notifications" / "Select when you'll be notified in-app." under the heading, above the options.
- **Notion**: section headings with no hint.
- People read a group's instruction ("Select all that apply") before choosing, so it belongs before the options.

**Rule:** in every `Fieldset` (CheckboxGroup, RadioGroup, and a Fieldset of labelled fields such as Date of birth or Next of kin), the order is **legend → hint → options/fields → error**.
- Hint: directly under the legend, `caption-regular` `text-muted` (same type as the field hint), gap legend→hint 0 at sm-style legends / matching the field label→hint rhythm — pick the gap from the local references (`reference/untitledui/components-checkboxes`, `components-radio-groups`, `components-toggles` anatomy files) and record it; then the options/fields below the hint with the same gap the legend→options has today (8 for a label-style legend, 16 for a group legend).
- Error: stays under the last option/field (where T13a/T13c put it), red with the `status-error` icon. The hint STAYS visible when there is an error (it is the instruction; it no longer occupies the error's slot). `aria-describedby` on the fieldset/group = hint id + error id when both show.
- Single fields (Input, Textarea, Select, Search, OTP) are unchanged: their hint stays under the field and the error replaces it.

## Do
- `docs/registry/ui/field.tsx` (Fieldset), `checkbox.tsx`, `radio.tsx` only as needed.
- Every page, example, fixture, spec-meta, `specs/*.md` (field, checkbox, radio, and any spec that describes Fieldset message order), `DESIGN.md` Forms bullet (keep the file ≤ 249 lines: edit the existing "Order:" bullet, don't add lines), tests (field, checkbox, radio, plus select/textarea/input/error-summary which render Fieldset) to the new order and the aria wiring.
- Use only the LOCAL reference extracts (`reference/README.md`); never open alignui.com or untitledui.com.

## Rules
- Preset classes only; `npm run lint:usage` clean on touched files. No tokens.json/preset/Button/Icon edits.
- Run your own dev server: `cd docs && NEXT_DIST_DIR=.next-t13d npx next dev -p 3343` (background); stop it at the end and remove any line it adds to `docs/tsconfig.json`. Never stop/restart 3310. `VERIFY_BASE=http://localhost:3343`.
- Checks: `npm run test:components -- --only <id>` for field, checkbox, radio, input, select, textarea, error-summary (with `AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`), `npm run specs`, `npm run specs -- --check`, `npm run check:contrast`, `npm run check:docs`, `npm run test:lint-usage`. No full verify/build/deploy/push (boss does).
- Docs are production: no draft/proposal/Figma/audit wording.

## Evidence — `docs/_review/t13d/`
before/after shots (light, dark, 1280, 390) of every Fieldset example on the field, checkbox, radio pages and Fieldset examples on input/select/textarea/error-summary; one comparison image ClickUp-style/Untitled reference | RSSB before | RSSB after (use the local Untitled capture; describe ClickUp in text, do not download Mobbin images).

## Report
Files, before → after (with gaps in px), aria wiring, tests changed, exact check commands and results, screenshot paths, open questions.
