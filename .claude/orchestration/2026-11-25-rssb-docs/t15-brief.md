# T15 — every example centred in its preview, one shared width system

Quality over speed. You cannot ask the user questions: decide, and report decisions.

## Why
The user sent a screenshot of the Dropdown/Checkbox "Show contributions" example: the group sits at the left of a wide preview frame with empty space to the right. Their words: "when you're displaying an example like this, please put it in the center. I think that's how Untitled and Align does it. And some places you're doing it like that, but at some places you're losing the plot… first fix what's there."

## Root cause (boss found)
`docs/components/docs/ComponentPreview.tsx` centres its children (`flex flex-wrap items-center justify-center gap-16 p-40`). But many pages wrap examples in their own helpers that defeat it:
- `const half = …` → `<div className="grid w-full sm:grid-cols-2"><div className="min-w-0">{node}</div></div>` — content in the LEFT half (checkbox, radio, field, input, select, textarea, search-field, otp-input, error-summary pages, maybe more).
- `full` / `wide` → `w-full` blocks whose content is left-aligned inside.
- Examples with their own `w-full` roots.

## Do
1. **Measure the references from the LOCAL extracts only** (`reference/README.md`; never open the live sites): how AlignUI (`reference/alignui/*/catalogue/*.light-1440.png` + anatomy) and Untitled (`reference/untitledui/components-*/catalogue/`) size and place an example in the preview: single control (button, badge, switch), a form field (input, select, textarea), a group (checkbox/radio group), a whole form, a menu/popover, a wide thing (table, pagination). Record the content max-width for each kind and confirm everything is centred horizontally (and vertically within the frame's min height). Write `docs/_review/t15/measurements.md`.
2. **One shared width system in the docs chrome** (you may edit `docs/components/docs/*` for this): e.g. a `PreviewWidth`/`ExampleWidth` wrapper (or a `width` prop on the example API) with a small set of named widths from the measurements (e.g. `control` = fit content, `field` ≈ the references' field width, `form` ≈ their form width, `full` for tables/wide layouts), always centred (`mx-auto`, `w-full max-w-…`). Content inside is left-aligned text as usual (labels stay left-aligned within the centred block) — the BLOCK is centred, not the text.
3. **Replace every page-local `half`/`full`/`wide` helper and every ad-hoc width wrapper** on every component and foundation page with the shared system. Grep all of `docs/app/**` for `sm:grid-cols-2`, `w-full`, `data-example=` wrappers, `max-w-` on example roots. Examples that intentionally show two things side by side (e.g. "label first" vs "label at end", light vs dark) stay side by side but the pair is centred.
4. **Narrow screens (390)**: the block fills the frame width minus padding; nothing overflows.
5. **A test that keeps it fixed**: extend `docs/scripts/tests/site.test.mjs` (or a new `preview-centre.test.mjs` the runner discovers) to open every component and foundation page at 1440 and 390 and check every preview's rendered content box is horizontally centred in its frame (|left gap − right gap| ≤ 2px, ignoring intentionally full-width blocks which must then span the frame) — list any exception explicitly in the test with a reason.
6. Markdown twins / llms output unaffected (check `npm run check:llms -- --base …`).

## Rules
- Do not change RSSB components (`docs/registry/**`), tokens, preset, specs content (other than if a spec md shows a wrapper that changed — unlikely).
- Docs chrome classes are allowed in `docs/components/docs/*` (that is the docs' own system); examples under `app/components/*/_examples` must keep using RSSB preset classes only (`npm run lint:usage` clean).
- Own dev server: `cd docs && NEXT_DIST_DIR=.next-t15 npx next dev -p 3344` (background); stop it at the end, remove any line it adds to `docs/tsconfig.json`, delete `.next-t15`. Never stop/restart 3310. `VERIFY_BASE=http://localhost:3344`.
- Checks: `npm run test:components` (all — the site test covers every page; with `AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`), `npm run lint:usage -- "app/**/*.tsx"`, `npm run test:lint-usage`, `npm run check:docs`, `npm run check:llms -- --base http://localhost:3344`. No full verify/build/deploy/push (boss does).
- Docs are production: no draft/proposal/Figma/audit wording.

## Evidence — `docs/_review/t15/`
Before/after page screenshots at 1440 and 390 (light; dark for a sample of 5) of EVERY component page plus Icons, Colour, Spacing; a contact sheet image of the after state; the measurements file.

## Report
The width system (names, values, sources), every page changed, exceptions and why, the new test and its results, exact check commands and results, screenshot paths.
