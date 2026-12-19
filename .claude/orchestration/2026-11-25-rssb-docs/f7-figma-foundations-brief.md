# F7: Foundation pages in Figma (DS TEST)

## Why
The owner (asleep, overnight run, 2026-12-03) asked for every documentation page to be put into Figma, "the whole process perfectly". The F6 pilot is done and approved by me: variables and styles are synced, Button has its nine frames and its component sets. Foundations come next. Read the F6 results first: `docs/_review/f6-figma-pilot/ROLLOUT.md`, `progress/LOG.md`, and the F6 brief `f6-figma-pilot-brief.md` (its **House rules** and **Show progress** sections apply here word for word, except that the pages you may change are the ones below).

## What to build
Figma documentation frames for the eight foundation pages of the docs site (`docs/app/foundations/<name>/page.tsx`): **Colour, Gradients, Typography, Spacing, Radius, Shadow, Icons, Illustration**.

- DS TEST pages (from `figma-pages.json`): colour 68:6, typography 68:7, spacing 68:8, radius 68:9, shadow 68:10, icons 68:11, illustration 68:12. Gradients has no page: create one named like its neighbours (copy the naming rule in `figma-pages.json`) directly after Colour, and add its id to `figma-pages.json`. Read each page first; if it holds old frames, log their names in LOG.md before deleting them; delete nothing else.
- In code: one module per foundation in `docs/app/figma/_components/` (e.g. `foundation-colour.tsx`) using the shared frame chrome in `_lib/frames.tsx` (flex only, nothing bold in the chrome, plain words, preset classes only). The content comes from the live foundation page and from `tokens/tokens.json` (every token, its value in light and dark, its `usage` note, its CSS variable and preset class) and `tokens/figma.json` ("Same as Figma" tables). Never type a value by hand.
- Frames per foundation (adapt the count, keep the numbering style `<Foundation> / NN Title`): 01 Overview (what it is and the main rule, with a specimen as the visual: swatch grid, type ramp, spacing ruler, radius set, shadow cards, icon grid, the illustration set; no new hero art is needed), then the token tables grouped as on the site, the usage rules and do/don't pairs from the site and `DESIGN.md`, dark values where the token has them, and a 09-style Footer. Each swatch, sample or ruler in Figma must be bound to the real variable or style after the send (`figma-bind-variables.js`; text samples use the text styles from Part A, shadow cards the effect styles, gradient swatches the paint styles).
- Icons: the Icon page may show the RSSB icon set (Iconsax, licensed for RSSB products; DS TEST is an RSSB file, so this is allowed). If it is quick and clean, also make each icon a Figma component in a "Components" section on the Icons page (`Icon / <name>`, 24 frame, stroke bound to `text-primary`), so later components can use instance-swap. If that is more than about an hour, skip it and say so.
- Send with `html_to_figma` (nodeId = the page id, `cssSelector: "[data-frame]"`), at most two sends per foundation, then bind and run `figma-dark-check.js` (0 mismatch). Pages without colour (Spacing, Radius) still get bound numbers.

## Order and pictures
One foundation at a time, Colour first. After each: a numbered picture in `docs/_review/f7-figma-foundations/progress/NN-name.png` (Figma `get_screenshot` of the page), one line in `progress/LOG.md` there (`NN-name | what it shows | what still looks wrong | next`). Look at each at full size.

## Rules
Everything in F6's House rules: you are the only agent on this Mac; your own server on port 3330 with `NEXT_DIST_DIR=.next-f7`; never touch 3310; load `figma:figma-use` before any `use_figma`; DS TEST only (`PmLgEyzQvQUOY0DgyaUaTV`), only the foundation pages above plus the new Gradients page; no commit, push or deploy; never print a key or token. The figma route stays out of nav, search, llms and markdown twins.

Checks before you report: `npx tsc --noEmit -p .`, `npm run lint:usage -- "app/figma/**/*.tsx" "app/figma/**/*.css"` (0), `npm run check:docs`, `node scripts/tests/site.test.mjs <your server>`. Stop your server and delete `.next-f7` at the end; restore `docs/tsconfig.json` with git if `next dev` changed it.

## Report
Per foundation: page id, frame ids, sends used, binding and dark-check numbers, picture, what still looks wrong. Then files touched, checks with results, open questions, "Decided without a benchmark". Keep it short.
