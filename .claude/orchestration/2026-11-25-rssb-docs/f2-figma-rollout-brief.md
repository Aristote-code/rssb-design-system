# F2: roll the Figma documentation page out to every component

User (2026-11-29): approved the Button page (look, hero illustration, extraction) and said "roll out". One builder at a time. Components are never restyled: only the documentation chrome around them.

## What exists (read these first, in this order)
- `docs/app/figma/_lib/frames.tsx`: the shared frames and the look. **Do not restyle it.** Frame order: 01 Overview (hero) · 02 Anatomy and rules · 03 Variants/sizes/states · 04 the same on dark · 05 Properties · 06 Spacing and tokens · 07 Don'ts and do's · 08 In RSSB screens · 09 Footer.
- `docs/app/figma/_components/button.tsx` (+ `button-donts.tsx`): the reference module. Every component gets one like it.
- `docs/app/figma/[id]/page.tsx`: the route and the `MODULES` map. `docs/app/figma/figma.css`: canvas, `.fd-soft`, `.fd-lead`, `.fd-sections`, `.figma-ring`, `.fd-art`.
- `docs/scripts/figma-export.mjs <id> [--shots dir]`: writes the static folder `figma/<id>/` and screenshots each frame.
- `.claude/orchestration/2026-11-25-rssb-docs/plan.md` sections "F1 round 2" to "round 4": what was learned.

## Rules that came out of the Button pilot (all binding)
1. Layout is **flex only**: no `<table>`, no CSS grid (`grid-cols-*`), no hand-written `<main>`. Use `ROW`, `COL`, `rows()`, `Fill` from frames.tsx. Figma turns flex into auto layout.
2. Nothing in the documentation chrome is bold. Titles use `fd-soft` on a `text-heading-*` / `text-feature-standard` class; labels are `text-caption-regular|medium`, `text-content-accent`, `text-label-sm`. Never `*-bold` classes, never `text-label-xs`, in the chrome. (Components keep whatever weight they have.)
3. A CSS `outline` is dropped by Figma: a focus state in a matrix is drawn with a real border (see `Ring` / `.figma-ring`; add a variant of that class in figma.css when a component's ring has another radius or colour).
4. Only RSSB preset classes and `var(--rssb-*)`. `npm run lint:usage -- "app/figma/**/*.tsx" "app/figma/**/*.css"` must print 0 findings; `node ../checker/bin/rssb.mjs check "app/figma/**/*.tsx"` may only report findings inside a live Don't that shows the mistake on purpose (put those in a `<id>-donts.tsx` file and list them in your report).
5. Text for people: sentence case, no agent wording ("the linter…", "report the gap"), no "draft/proposed/Figma/audit" wording. `aria-label` every frame as frames.tsx already does.
6. Every section title, stage and gap comes from frames.tsx helpers (`Frame`, `Block`, `Stage`, `Captioned`, `Name`, `LEAD`). If a component needs a helper that does not exist, add a small one to frames.tsx in the same style; do not fork the look inside a module.
7. Frames are 1440 wide; a frame may be `wide` (1920) only when its grid truly does not fit.

## Step 1: make the template reusable (small, do it first)
- `HeroArt` moves to frames.tsx: `<HeroArt id alt />` renders `<img src={"/figma/" + id + "-hero.svg"}>` in `.fd-art`. **The boss draws the SVGs** (`docs/public/figma/<id>-hero.svg`, `docs/scripts/figma-art.mjs`): never create, edit or delete those files. If one is missing when you export, report it and carry on.
- Pull the generic parts of Button's module into frames.tsx so a module only supplies what is its own: a `StateMatrix` (rows = states, column groups = sizes or options, cells from a render function, section per variant when the component has variants; the frame title and lead adapt: a component with no variants is "Sizes and states"), the size cards (`Spec2`-style rows from `spec.sizes[].tokens` and any other measurement the module gives), and a token card list that works when a component has no variants (group by state or by part, from the spec's token data, whatever that component's spec provides; read 3 or 4 different `specs/*.spec.json` before deciding the shape).
- `page.tsx`: a frame whose data a component does not have is left out (and the "NN / NN" counter follows), never drawn empty.
- Button must look exactly as it does now after this step: export it and compare each frame's screenshot with `docs/_review/f1-figma/*.png` (copy those to `docs/_review/f1-figma/before/` first).

## Step 2: batch 1 modules
`input`, `checkbox`, `badge`, `alert` (one form field, one selection control, one display component with variants, one feedback component with variants). For each:
- Read `specs/<id>.md` (Don'ts first), `specs/<id>.spec.json`, `docs/app/components/<id>/page.tsx`, its `_examples/` and `fixtures/page.tsx` (the fixtures show how to put the component in every state).
- Write `docs/app/figma/_components/<id>.tsx` with: `DESCRIPTION` (two short paragraphs for designers), the anatomy stage with numbered parts and `overviewParts()`, `overviewFeatures(spec)` (3 or 4 Spotlight rows with real numbers from the spec), the matrix (every size and option in every state the spec lists; forced hover/pressed from the spec's tokens or the component's own state classes; focus with a real-border ring), `PROPERTY_ORDER` + `propertyExamples()` (a live example per value), measurements for the spacing frame, `liveExamples()` (live Don'ts where the mistake can be drawn with the real component, live fixes and Do's; reuse the page's `_examples/*` where they fit), and `screens()` (2 or 3 RSSB screens inside AppShell at desktop width, from the docs' RSSB examples).
- Register it in `MODULES`.

## Checks (per component, then once at the end)
- `npx tsc --noEmit -p .` (no errors under app/figma), lint:usage 0, rssb check as rule 4.
- `node scripts/figma-export.mjs <id> --shots _review/f1-figma/<id>` and **look at every frame at full size** (crop tall frames; do not judge from a thumbnail). Fix what looks off: cramped rows, overflowing text, uneven columns, a stage with one tiny thing lost in it, empty frames.
- `npm run check:docs` and `node scripts/tests/site.test.mjs` once at the end (the route must stay out of nav, search, llms and markdown twins).
- Use ONE dev server on your own port (3330) with `NEXT_DIST_DIR=.next-f2`; stop it and delete that folder when done. Do not use port 3310. `next dev` may edit `docs/tsconfig.json`: restore it with git checkout. Do not run the full verify. Do not commit, push, or use any Figma tool.
- Machine notes: `/usr/bin/git` and `python3` are broken (Xcode licence): use `/Library/Developer/CommandLineTools/usr/bin/git` and node. Playwright: `~/.claude/skills/extract-site/node_modules/playwright`.

## Report
Files touched; commands and results; screenshot folders; for each component what the spec has that you could not show and why; anything in frames.tsx you added; open questions. Say plainly if a frame still looks weak.

## Queue after batch 1 (boss reviews and draws the hero art between batches)
2. button-group, select, radio, switch, textarea · 3. search-field, combobox, date-picker, amount-input, phone-input · 4. toast, tag, avatar, card, stat-card · 5. tabs, breadcrumbs, pagination, stepper, link · 6. modal, drawer, dropdown-menu, tooltip, popover · then the rest of forms, display, navigation, overlay, layout and the 7 pattern components, about 5 per batch (98 in all).
