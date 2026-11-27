Quality over speed: the user said "don't rush, I need it done perfectly". You cannot ask the user questions: decide, and report decisions.

## Read first (all under `/Users/ariga/Documents/rb-design-system/`)
- `AGENTS.md` ("Adding a component", the checks, "Set up a product"), `DESIGN.md` (Forms section, role tables, size parity), `tokens/tokens.json`, `docs/registry/tailwind/rssb-classes.json` (the ONLY classes you may use).
- Existing components you MUST reuse instead of re-implementing (Button, Icon, Dropdown menu, Field parts and FieldTextProvider for any words, Error summary, Switch, Checkbox, Radio, Input, Select, Search field): their sources in `docs/registry/ui/` and their `specs/*.md`. Reference implementations for quality: `docs/registry/ui/button.tsx`, `input.tsx`, `dropdown-menu.tsx`.
- Reference docs pages (copy their structure and quality): `docs/app/components/field/**` and `docs/app/components/button/**` — each example is its own file in `_examples/`, the page renders it and prints the same file as its code.
- UX authority: the wave's DECISIONS file (named below), `audit/briefs/README-display-overlay.md` (shared decisions) and this component's benchmark file (named below). These OVERRIDE the Figma brief. Figma inventory + RSSB taste: this component's brief in `audit/briefs/` and its renders in `audit/briefs/shots/`.

## Canonical first (user direction, overrides older benchmark choices where they conflict)
- Components must look canonical: start from how AlignUI v1.2 and Untitled UI present the component (anatomy, sizes, density, wording) and depart only with a clear reason (accessibility, RSSB tokens, Kinyarwanda/French text growth). Little text: no helper words the references don't print.
- **Measure only from the LOCAL extracts** (`reference/README.md`, `reference/alignui/INDEX.md`, `reference/untitledui/INDEX.md`; per example `.png`, `.tsx.txt`, `.anatomy.json`, plus MIT sources in `reference/*/source/`). Never open alignui.com or untitledui.com. Write `docs/_review/<id>/measurements.md` (AlignUI | Untitled | RSSB) citing the reference files, and make one side-by-side comparison image AlignUI | Untitled | RSSB.
- Icons: linear inside controls; standalone icons (empty states, feature icons) use `variant="bulk"` (indigo, as in the RSSB Figma).
- Forms rules already in DESIGN.md (label, field, message under it; "(Optional)" only; group hint under the legend) apply wherever your component uses fields.
- **Every example is centred in its preview** using the docs' shared `ExampleWidth` (`docs/components/docs/ExampleWidth.tsx`: `fit | field | form | wide | full`); never a page-local width wrapper. `preview-centre.test.mjs` must pass for your page.

## Speed (user direction 2026-11-27: rounds were taking hours)
- Read ONLY: AGENTS.md "Adding a component", DESIGN.md sections your component touches, the decisions for your component, your component's reference folders, and one similar existing component as a pattern. Do not read the whole system.
- While building, test only your component: `npm run test:components -- --only <id>` (add `preview-centre` once at the end). Do not re-run other components' tests.
- Screenshots: the reference comparison image plus light/dark at 1440 and 390 of your page. No before/after sets unless you changed an existing component.
- Use the shared server on 3310 (`VERIFY_BASE=http://localhost:3310`) unless your prompt gives you a port.

## Build
1. Scaffold with `cd docs && npm run new:component -- <id> "<Name>" <group>` (command given below).
2. Registry source on the preset, reusing existing components; forwardRef; native attributes pass through; controlled + uncontrolled where it applies.
3. Docs page via `ComponentDocPage`, plus examples to the **examples bar**: every variant, size, state and slot gets its OWN titled live example block (Preview/Code in place), plus at least 6 real RSSB scenario blocks (members, employers, contributions in RWF, claims, statements, pensions, settings). Typically 15–25 blocks. Each in the "On this page" rail and printed in the markdown twin. NO FAQ section.
4. `docs/scripts/spec-meta/<id>.json` with aliases agents will guess; `specs/<id>.md` with rules, ≥6 good and ≥3 bad RSSB examples (bad ones name the lint rule they trigger or say "review only").
5. Fixtures page (every size × state × slot) and `docs/scripts/tests/<id>.test.mjs` (keyboard per the WAI-ARIA APG pattern, label/hint/error wiring, sizes, states, long translated labels at 390, no console errors, axe when AXE_PATH is set).
6. Reference comparison image (AlignUI | Untitled | RSSB) + Figma comparison image + `DIFF.md` in `docs/_review/<id>/` (internal only, never linked from pages) and screenshots (page light/dark at 1440, 390, state grid light/dark).

## Rules
- The docs are the finished product shown to people: no "Draft", "proposed", "proposal", Figma, audit or decision-id wording on the page, examples, twin or specs md. State the system as fact. A site test enforces this.
- Preset classes only; icons only via `<Icon name>` (status icons use `status-*` names); `npm run lint:usage` must be clean on your files and examples.
- Do NOT edit shared files: tokens.json, the preset, DESIGN.md body, Field/Input/Button/Icon/Switch/Dropdown sources, other components, shared scripts, docs chrome (`docs/components/*`, `docs/lib/*`). If you need a token, a rule or a shared change, list it in your report (name, value, reason) — don't add it.
- **Concurrency**: other workers build components at the same time. Do NOT run full `npm run verify` or `npm run build`. Run your OWN dev server (port and dist dir given in your prompt: `cd docs && NEXT_DIST_DIR=<dir> npx next dev -p <port>` in the background); stop it at the end, remove any line it adds to `docs/tsconfig.json` and delete the dist dir. Never stop or restart 3310. With `VERIFY_BASE=http://localhost:<port>`: `npm run test:components -- --only <id>`, `npm run test:components -- --only preview-centre`, `npm run lint:usage -- "app/components/<id>/**/*.tsx"`, `npm run specs`, `npm run check:contrast`, `npm run check:docs`, `npm run test:lint-usage`, `npm run check:llms -- --base http://localhost:<port>`. axe: `AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`. Scratch files prefixed with your component id.
- A needed npm dependency: pin it, `npm install` once, and say so (package.json/lock is the one shared-file exception).
- Any Kinyarwanda you write: list it in the report as needing native-speaker review.
- Leave status as draft in the meta (the page shows no Draft tag).

## Acceptance
- All the commands above pass for your component; axe 0 violations (light/dark, 1440/390); no console errors.
- Every applicable DECISIONS item implemented — include a checklist (decision id → where).
- Size parity: anything interactive that sits in a row with controls matches the control heights (36/40/48); tap targets ≥40 on touch.
- Examples bar met (list the example titles and the count).

## Report
Files, API (precise), decisions checklist, example titles + count, tokens/rules/shared changes needed, dependency added, check outputs, screenshot paths, open questions, Kinyarwanda to review.
