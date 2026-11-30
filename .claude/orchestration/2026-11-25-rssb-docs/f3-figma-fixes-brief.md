# F3: fix the documentation mistakes (template, Button, batch 1)

User (2026-11-29): "double check how the documentation is… lots of mistakes on both ends, in Figma and code." An independent audit of the Button page confirmed it: `f1-button-audit.md` (same folder; read it first, all of it). Numbers and token tables were right; the hand-written and shortened text was not. The same faults are visible in batch 1 (column heads such as "leadingIcon", "showDot"; section leads quoting "(control-sm-height), caption-regular value"; "badgeStatusVariants"; "Small 36" with no unit).

These pages are read by **designers in Figma**. Fix the cause in the shared template so every component gets it, then fix Button and batch 1 (input, checkbox, badge, alert).

## Decisions already made (do not reopen)
- **Delete in a table row is a quiet action** (ghost `sm`, or inside the row's menu), never a red outlined button on every row. The owner decided this. Change the fix example of the Don't "Solid red as the first step" in `specs/button.md` and anything that repeats it (docs page example, live fix in the Figma module). The red outlined `destructive` button stays for a single destructive action on a page, a card or a menu.
- **Code-style text uses DM Mono** on these pages (Figma has no Liberation Mono, so mono labels arrive uneditable). In `figma.css`: `[data-figma-doc] .font-mono, [data-figma-doc] code, [data-figma-doc] pre { font-family: "DM Mono", var(--rssb-font-mono); }`, and the export must load DM Mono 400 and 500 from Google Fonts beside DM Sans (find where the export gets its DM Sans link; the route may need a `<link>` or `next/font`). Do not change `--rssb-font-mono` or tokens.json. Verify in the exported `index.html` that mono text computes to DM Mono.
- **No "proposed/draft" wording** on a page, and no dark-theme claim either: say nothing about how dark was made. Frame 04 lead: "The same grid on the dark theme."

## Rules for all text on these pages
1. Written for a designer. No file paths, no import statements, no ARIA attribute names, no prop names in camelCase, no token or type-style names (`control-sm-height`, `caption-regular`) in running text, headings or column heads. Say "leading icon", "keyboard focus", "the label", "36px tall".
   - The **Properties** frame is the one place prop names and values appear as names, because that is its subject. The **Spacing and tokens** frame is the one place token names appear, as names in their chips.
   - Text pulled from the spec (`intent`, `use`, `avoid`, `description`, state `behaviour`) is written for agents and developers. Do not paste it into leads. Each module supplies its own short designer-facing leads; the spec stays the source for numbers, names and counts.
2. **Never cut a rule or a sentence mechanically** (the `split(/(?<=\.)\s/)[0]` trick is removed). Each module exports `RULES: { title: string; text: string }[]`: a 2 to 5 word title and one or two plain sentences that keep the rule's real meaning, including its important exception. Check each against `specs/<id>.md`.
3. Units: every measurement is written with `px` ("36px", "2px wide, 2px away").
4. One name and one order for states everywhere on a page (Spotlight, matrix, token cards): the matrix order. The keyboard focus state is labelled "Focus (keyboard)".
5. Sentence case, British spelling (colour), no "Fix:" prefix under a heading that already says "The fix" (strip it when rendering; the md keeps its own text).
6. No claim the sources do not support ("each one is checked in review", "drawn at every value", "the same for every variant"). If a statement is a count or a list, compute it from the spec.
7. A value shown as "none" for a border or fill that is really transparent reads "None (transparent)".

## Template fixes (docs/app/figma/_lib and the modules)
- Hero: remove the import statement line and the "Code → docs/registry/…" foot. Keep "Documentation →" and show it as a designer can use it (the page path is fine). Rename the right column: eyebrow "Overview", title "At a glance".
- Languages row: "Kinyarwanda, English and French" with the count computed from that list (one shared constant), not a literal 3.
- Footer: drop Version and Source. Keep the logo block, Component and Generated.
- Properties: boolean props with a null default show "false"; the "Other attributes" lead becomes accurate (standard attributes passed to the element; class and style are for layout only).
- Shared tokens: label values as light values, include every token the component really uses (Button: `border-focus-error`), lead computed or neutral.
- Lists that duplicate the spec are read from the spec: variants, sizes, states, which variants use the red ring. Hard-coded numbers and token names that the spec has are read from the spec; where the spec lacks them (Button's link sizes), read them from the component's own exported table if it has one, else keep them in ONE clearly commented constant.
- Stale anchors (`#frame-04-properties`, `#frame-06-donts-dos`) and stale frame-number comments fixed; add a tiny helper so anchors are built from the frame slug, never typed.
- Screens and Do's that show the same flow use the same labels.
- Export: also write `figma/<id>/single.html` (the same page with figma.css and every image inlined as data URIs) for Figma's HTML import.

## Content fixes in the source rules (they are code: run the checks)
- `specs/button.md`: the row-delete fix (decision above); the Do "Card footer link" text (its **label** starts at the content edge, the icon is trailing); the Do "Sign in with national ID" label made one to three words (keep the meaning; adjust the docs example and anything that repeats it).
- After editing any `specs/*.md` or docs example: `npm run check:docs`, `npm run test:lint-usage`, `npm run test:checker` must pass. Do not run the full verify.

## Then audit your own four pages the same way
For input, checkbox, badge and alert, check every number, token, count, prop default and statement on the page against `docs/registry/ui/<id>.tsx`, `specs/<id>.spec.json`, `tokens/tokens.json`, `specs/<id>.md`, and apply the text rules above. List what you corrected. An independent audit runs after you, so be strict.

## Checks and report
- Per component: `npx tsc --noEmit -p .` (no errors under app/figma), lint:usage 0 on app/figma, rssb check only the intentional live Don't findings, `node scripts/figma-export.mjs <id> --shots _review/f1-figma/<id>`, then look at every frame at full size.
- Same machine rules as before: one dev server on port 3330 with `NEXT_DIST_DIR=.next-f2`, stopped and cleaned at the end; restore `docs/tsconfig.json`; never port 3310; never touch `docs/public/figma/*.svg` or `docs/scripts/figma-art.mjs`; no Figma tools; no commit; `/Library/Developer/CommandLineTools/usr/bin/git` and node (no python). **Do not put secrets or environment values on a command line** (start servers with only the variables they need).
- Report: for each audit finding (by number) what you changed and where; the same for the batch 1 corrections; commands and results; anything you could not fix and why.
