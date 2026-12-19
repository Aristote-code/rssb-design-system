# F8: Figma rollout batch (docs frames + component sets), one batch of components

## Why
Overnight run, 2026-12-03/04: the owner asked for every documentation page in Figma, "the whole process perfectly". F6 (Button pilot) proved the process; F7 did the foundations. This brief is reused for every batch; **your batch is named in your prompt**.

## Read first
- `docs/_review/f6-figma-pilot/ROLLOUT.md` (the steps per component, what is generic and what is not, known limits) and `progress/LOG.md`.
- The F6 brief `f6-figma-pilot-brief.md` (same folder): its **House rules**, **Show progress** and Part C rules apply word for word, except the pages you may change are your batch's pages (ids in `figma-pages.json`).
- `figma-make-components.js`, `figma-make-components-data.mjs`, `figma-bind-variables.js`, `figma-dark-check.js` (orchestration folder); `docs/app/figma/` (route, `_lib/`, `_components/`, `[id]/kit/page.tsx` with its `KITS` map); `docs/scripts/figma-export.mjs`.
- Per component: `specs/<id>.md`, `specs/<id>.spec.json`, `docs/registry/ui/<id>.tsx`, its docs page and fixtures.
- Load `figma:figma-use` before any `use_figma`, and `figma:figma-generate-library` before building component sets.

## Per component, in this order (ROLLOUT steps 1 to 8)
1. **Docs frames in code.** If `docs/app/figma/_components/<id>.tsx` exists, bring it up to today's component (spec names, variants, sizes, states, tokens, rules and Don'ts from the spec and `.md`; nothing from memory). If it does not exist, write it on the Button module's pattern, nine frames `<Component> / 01 Overview … 09 Footer`. Export, look at every frame at full size, fix what is off.
2. **Hero art** (`docs/public/figma/<id>-hero.svg`) is the boss's: never edit `figma-art.mjs` or a `*-hero.svg`. If a component has none, use the overview frame's live component specimen as the visual, on the same canvas, and list it under "needs hero art".
3. **Figma page:** read it, log old frame names in your LOG, delete only those, send the nine frames (`html_to_figma`, nodeId = page id, `cssSelector: "[data-frame]"`; at most two docs sends per component), fix converted layout faults (reuse or generalise `figma-fix-button-icons.js` when a Button sits inside), bind, dark check **0 mismatch**.
4. **Component sets:** add a `Kit` to the module and to `KITS`, axes from the spec (variant/hierarchy, size, state; booleans for optional parts; text properties for labels; instance-swap with the `Icon / <name>` components if F7 made them, otherwise plain icon layers). Composite components (built from other RSSB components) should use **instances** of the sets that already exist in DS TEST (Button 282:21 and those made in earlier batches) where the conversion allows; if it does not, say so and keep plain layers. Generalise `figma-make-components.js` / its data filler rather than forking per component; a second run must update in place (created 0). Put the sets in a "Components" section above the docs frames, named as Figma libraries expect (`Input`, `Input / …`). Prototype hover and press where the component has them.
5. **Designer check:** instance, toggle each property, switch each axis, long Kinyarwanda content where text grows, Dark mode; screenshots; remove the check frame.

## Pictures
`docs/_review/f8-figma-batches/progress/NN-<id>-<what>.png` (Figma `get_screenshot`), one line each in `progress/LOG.md` there: `NN-name | what it shows | what still looks wrong | next`. Number on from the highest number already in the folder. At least per component: the page after the docs send, the component set, the instance check.

## Checks before you report
`npx tsc --noEmit -p .`, `npm run lint:usage -- "app/figma/**/*.tsx" "app/figma/**/*.css"` (0), `node ../checker/bin/rssb.mjs check "app/figma/**/*.tsx"` (only intentional Don'ts), `npm run check:docs`, `node scripts/tests/site.test.mjs <your server>`. Your own server on port 3330 with `NEXT_DIST_DIR=.next-f8`; stop it and delete `.next-f8` at the end; restore `docs/tsconfig.json` with git if `next dev` changed it. No commit, push or deploy.

## Report
Per component: page id, frame ids, set ids and variant counts, sends used, binding and dark-check numbers, pictures, what still looks wrong, "needs hero art" if so. Then: generic script changes, files touched, checks with results, open questions, "Decided without a benchmark". Short.
