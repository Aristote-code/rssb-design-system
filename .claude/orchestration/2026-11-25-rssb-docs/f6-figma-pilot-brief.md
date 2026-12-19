# F6: Figma pilot. Bring DS TEST up to date, re-send Button, and make Button a real Figma component

## What the owner decided (2026-12-03)
"can we now move to putting the documentation to figma". Answers to my questions:
- **File:** keep DS TEST (`PmLgEyzQvQUOY0DgyaUaTV`): it already has 145 pages, the variables of 29 November and 10 component pages.
- **Components:** "Real components with each page": every documentation page also gets a real Figma component set (variants, properties, bound to the variables) that designers drag into their files.
- **Order:** refresh first (variables, styles, foundations, the 15 built pages), then roll out the other components 5 at a time, then patterns.

This brief is the **pilot**: Parts A to D on Button only. The owner sees the result before anything is rolled out, so it must meet the bar on its own. Work one part at a time and leave pictures as you go (section "Show progress").

## Read first
- `.claude/orchestration/2026-11-25-rssb-docs/plan.md`, sections "F1 round 2" to "F5 batch 3 built" (what was learned about html_to_figma, binding, dark check, page structure) and the last sections (what changed since: G2 look pass, gradients, the Button with `bg-gradient-action`, border `border-action`, lit `::before` edge and `shadow-action-rest`).
- `f2-figma-rollout-brief.md` (the rules for the documentation frames: flex only, nothing bold in the chrome, outline is dropped so focus is a real border, preset classes only, plain words). They still hold.
- `figma-pages.json` (page ids), `figma-bind-variables.js`, `figma-dark-check.js`, `figma-page-text.mjs` (all in the orchestration folder).
- `docs/app/figma/` (route, `_lib/frames.tsx`, `_components/button.tsx` and `button-donts.tsx`), `docs/scripts/figma-export.mjs`.
- `tokens/tokens.json`, `docs/app/tokens.css`, `specs/button.md`, `specs/button.spec.json`, `docs/registry/ui/button.tsx`, `docs/app/components/button/fixtures/page.tsx`.
- **Before any `use_figma` call, load the `figma:figma-use` skill; before building components, also `figma:figma-generate-library`.** Follow them.

## Part A: variables and styles from `tokens.json` (the source of truth)
The variables in DS TEST were made by hand-written calls on 29 November; the tokens have changed a lot since (canvas, gradients, action border and shadows, guide tokens, new shadows and blur, brand tokens from IMISANZU). Make this repeatable:
- `docs/scripts/figma-sync-tokens.mjs` reads `tokens/tokens.json` and writes one or more `use_figma` scripts (into `figma/sync/`, git-ignored) that **create or update in place** (never duplicate, never delete a variable that frames are bound to: rename or update it):
  - collections **Primitives** (hidden from pickers), **Colour** (modes Light and Dark, aliases to primitives where the token is an alias), **Spacing and size**, **Radius and border**; scopes and the WEB code syntax `var(--rssb-<token>)` on every variable, as now. Keep the collection ids that exist (Primitives 70:2, Colour 70:68, Spacing and size 70:161, Radius and border 70:235).
  - **text styles** for every typography token (DM Sans; DM Mono for mono), named by group like `Heading/H1`, size, line height, weight and letter spacing from the token.
  - **effect styles** for every shadow token (`shadow-*`), with each shadow colour bound to a Colour variable where one exists so dark mode follows; where the dark value differs and cannot be bound, say so in the report.
  - **paint styles** for every gradient token (`gradient-*`), the eased stops as they are in `tokens.css`; where a gradient has a dark value, bind the stops to variables if Figma allows it, else a second style named `… / Dark`, and say which.
  - the scrim blur as a background-blur effect style.
- Print a summary per run: created / updated / unchanged, per collection and style kind. Run it twice: the second run must change nothing.
- Then re-run the binding script on one of the old pages (Input) to prove nothing that was bound came loose.

## Part B: the Button documentation page, current
- Bring `docs/app/figma/_components/button.tsx` (and the shared frames only if a frame needs it) up to today's Button: 10 variants with their real names and guidance from `specs/button.spec.json` (the description still says "Eight variants"), the gradient fill, border and shadow tokens in the tokens frame, current rules and Don'ts from `specs/button.md`. Every number and name comes from the spec, not from memory; hand-written sentences only where the spec has none.
- **The hero illustration** (`docs/public/figma/button-hero.svg`) is mine: I redraw it for the gradient button. Never edit `figma-art.mjs` or any `*-hero.svg`. If it has not changed by the time you export, export anyway and say so.
- Export (`node scripts/figma-export.mjs button --base <your server> --shots _review/f6-figma-pilot/button`), look at every frame at full size (crop tall ones), fix what looks off.
- In DS TEST, on the Button page (`68:15`): delete only the old Button frames `95:2` to `103:2` (check each id's name first; write the list in LOG.md before deleting), send the nine new frames with `html_to_figma` (nodeId = the page id, `cssSelector: "[data-frame]"`, `single.html`), then run `figma-bind-variables.js` and `figma-dark-check.js` on the page. Dark check must be 0 mismatches.

## Part C: Button as a real Figma component (the new part)
The documentation frames show the component; the component set is what designers use. It must come **from code**, like the frames, so it stays in step:
1. **A component sheet in code.** A new frame type in the Figma route (e.g. frame "10 Components", or a separate route `/figma/<id>/kit`: your choice, say why) that renders every variant of the live `Button` once, each wrapped in an element whose accessible name is the Figma variant name, e.g. `Hierarchy=Primary, Size=Medium, State=Default`, and whose parts carry names the conversion can find (`Label`, `Leading icon`, `Trailing icon`, `Spinner`). States are forced the same way the documentation matrix forces them; focus is a real border, not an outline.
   - Axes (as Untitled UI and AlignUI do it): **Hierarchy** (the 10 variants, spec names in sentence case), **Size** (Small, Medium, Large), **State** (Default, Hover, Focus, Pressed, Disabled, Loading). Leading and trailing icons are **boolean properties**, not variants; the label is a **text property**; the icons are **instance-swap properties** if the icons exist as Figma components, otherwise leave a placeholder icon and say so (icon components are a later step).
   - **Icon-only** buttons are a second component set (`Button / Icon only`), same axes without Link. Link has no icon-only form.
   - On-brand and On-brand ghost belong on a gradient surface: their cells sit on `gradient-brand` so they read correctly, but the component itself has no background.
2. **The conversion.** A saved, reusable `use_figma` script (`figma-make-components.js` in the orchestration folder) that, on a page: finds the sheet's named frames, turns each into a component (`createComponentFromNode`), sets the layer names, combines each set with `combineAsVariants`, lays the set out in a tidy grid with the variant property order Hierarchy → Size → State, adds the boolean, text and instance-swap properties and wires them to the layers, gives the set a description from the spec's intent and a link to `/components/button`, and binds colours, spacing and radius to the variables (reuse the logic of `figma-bind-variables.js`; gradients use the paint styles, shadows the effect styles, text the text styles from Part A). Safe to run twice: a second run updates the existing set instead of making another.
3. **Prototype interactions** on the default variants: while hovering → Hover, while pressing → Pressed (Figma's standard "interactive component" setup), if it can be done without hurting the rest.
4. **Check it like a designer would:** make an instance, toggle each property, switch Hierarchy, Size and State, change the label to a long Kinyarwanda one ("Ohereza imenyekanisha ry'ukwezi") and check the button grows (hug width, fixed height per size), switch the page to Dark mode and check the instance follows. Screenshot each (Figma `get_screenshot`) into the progress folder.
5. Put the component sets on the Button page in a section titled "Components" above the documentation frames, named as Figma libraries expect (`Button`, `Button / Icon only`).

## Part D: what it takes, for the rollout
Write `docs/_review/f6-figma-pilot/ROLLOUT.md`: the exact steps per component (code module, sheet, export, send, convert, bind, check), what was generic and what was Button-specific, the time and number of Figma calls each step took, what will be hard for components without variants (Card, Table, Modal…), and your proposal for the batch size. Keep it short.

## House rules
- **You are the only agent on this Mac.** One browser and one test file at a time. Your own docs server: `NEXT_DIST_DIR=.next-f6 npx next dev --port 3330` from `docs/` (or a production build + `next start --port 3330`); stop it and delete `.next-f6` at the end. **Never start, stop or test against the owner's preview on 3310.** `next dev` may edit `docs/tsconfig.json`: restore it with git. Do not run `npm run verify`, `check:export` or the whole test batch. Git binary `/Library/Developer/CommandLineTools/usr/bin/git`. No commit, push or deploy.
- **Figma:** only the claude.ai Figma connector (tools `mcp__6e6b41b6-…`), signed in as the RSSB account; only the file `PmLgEyzQvQUOY0DgyaUaTV` (DS TEST). **Never write to any other Figma file** (IMISANZU and the RSSB Design System file are read-only). In DS TEST change only the Button page (`68:15`) and the variables and styles; leave every other page, and "Archive (earlier tests)", untouched. Delete only what this brief names, after logging it. Each `html_to_figma` send is costly: at most three sends of the Button frames in this task; test the conversion on a small sheet first.
- The `figma-key` token in `~/.claude.json` is never printed, copied or put on a command line; GET only, in the `X-Figma-Token` header. The `.env.local` key is never read.
- Iconsax icons are licensed for use inside RSSB products: they may go into DS TEST (an RSSB file), never into a public folder or page.
- Docs pages are production: plain words, no "draft", "proposed", "Figma", "audit" wording on rendered docs pages (the Figma frames may name Figma where it helps a designer).
- Checks before you report: `npx tsc --noEmit -p .`, `npm run lint:usage -- "app/figma/**/*.tsx" "app/figma/**/*.css"` (0), `node ../checker/bin/rssb.mjs check "app/figma/**/*.tsx"` (only intentional Don'ts), `npm run check:docs`, `node scripts/tests/site.test.mjs <your server>` (the Figma routes stay out of nav, search, llms and markdown twins).

## Show progress (the owner follows through pictures)
`docs/_review/f6-figma-pilot/progress/NN-name.png` from 10 upward, each with a line in `LOG.md` there: `NN-name | what it shows in plain words | what you are doing next`. At least: the variables and styles panels after Part A; the Button page overview in Figma after Part B; the Button component set in Figma; an instance with properties toggled; the instance in Dark mode; the long Kinyarwanda label. Look at each at full size and say plainly what still looks wrong.

## Report
Per part: what was built, files, the Figma node ids (page, frames, component sets), the sync summary, binding and dark-check numbers, commands and results, pictures and what still looks wrong, open questions, and "Decided without a benchmark".
