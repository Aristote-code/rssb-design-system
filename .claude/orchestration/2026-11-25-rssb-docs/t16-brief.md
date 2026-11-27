# T16 — Button `link` variant, Card footer alignment, Card subtle in dark

Quality over speed. You cannot ask the user questions: decide, and report decisions.

## Why
Card review: the card footer's forward action ("Pay contribution →") is a tertiary sm Button, whose own 12px padding puts its label 12px in from the card's content edge, so it does not line up with the title and text above it. Both references solve this with a padding-less link-style button: AlignUI `Link Button` (`reference/alignui/ui-link-button/`) and Untitled's `link color` / `link gray` button variants (`reference/untitledui/components-buttons/`). RSSB should have the same, canonical. Separately: Card `variant="subtle"` uses `bg-subtle`, which is neutral-800 in dark — the same as `bg-surface` — so a subtle group inside a card has no visible fill in dark mode.

## Do
1. **Measure** AlignUI Link Button and Untitled link buttons from the LOCAL extracts only (`reference/README.md`; never open the live sites): heights, type style, icon size and gap, underline (rest/hover), colours (primary/gray/error), hover/pressed/focus ring shape, disabled. Write `docs/_review/t16/measurements.md`.
2. **Button `variant="link"`** in `docs/registry/ui/button.tsx` (you own Button for this task): no padding, no fill, no edge; label in the link colour (`text-link` — a link button IS a link-styled action, so D-C4 allows it), underline per the references (pick and justify), hover/pressed per references on RSSB tokens, the standard focus ring (follow the existing ring rules; red for a destructive link is NOT needed unless a reference shows it), disabled faded per the existing disabled rules. Sizes: it hugs its label; keep the `size` prop meaning only the type size/icon size (sm = caption, md = content) — measure and decide; height must still give a ≥24px target and the row it sits in must not shift. Icons via `leadingIcon`/`trailingIcon` as other variants. Works with `asChild` (real `<a>` for navigation) as other variants do.
   - Update `colours` table (check:contrast reads it), spec-meta (`button.json`: variant guidance "link: an inline or footer action that must line up with text; navigation uses asChild with an <a>"), `specs/button.md` (good + bad examples), the Button page (new titled examples: Link, Link with trailing arrow, Link sizes, Link disabled, Link in a card footer; centred via `ExampleWidth`), fixtures, `button.test.mjs` (no padding: label left edge = button left edge; underline; focus ring; keyboard; asChild link), and DESIGN.md wording if the Buttons rules list variants (keep ≤ 249 lines; edit in place).
3. **Card**: `CardFooter` examples and docs use `<Button variant="link" size="sm" trailingIcon="arrow-right">` (or the size you decide) so the label lines up with the content edge; update `specs/card.md`, card page, card tests (footer label left edge = title left edge), and `docs/_review/card/DIFF.md` (remove the gap note).
4. **Card subtle in dark**: make `variant="subtle"` visibly different from the card around it in dark WITHOUT changing `bg-subtle` globally (it also drives hover rows, table headers and disabled fields). Choose from existing tokens with evidence (e.g. `bg-muted` in dark, or a dark-only class pairing) and the references' dark insets (Untitled dark captures in `reference/untitledui/*/catalogue/*.dark-1440.png`). Text on it must pass `check:contrast` (add the pairs to the card `colours` table). If no existing token works, propose one (name, light/dark values, usage note) in your report instead of adding it.

## Rules
- Preset classes only; `npm run lint:usage` clean on touched files.
- Own dev server: `cd docs && NEXT_DIST_DIR=.next-t16 npx next dev -p 3356` (background); stop it at the end, remove its `docs/tsconfig.json` line, delete `.next-t16`. Never touch 3310. `VERIFY_BASE=http://localhost:3356`.
- Other workers are building Avatar/UserChip (3352), Empty state (3354), Spinner/ProgressBar/Skeleton (3355) right now; never edit their files. Empty state uses Button — your change must not alter existing variants.
- Checks: `npm run test:components -- --only button`, `--only card`, `--only preview-centre` (scope with `PREVIEW_PAGES=/components/button,/components/card` if other pages are mid-build), `npm run specs`, `npm run specs -- --check`, `npm run check:contrast`, `npm run check:docs`, `npm run test:lint-usage`, with `AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`. No full verify/build/deploy/push.
- Docs are production: no draft/proposal/Figma/audit wording.

## Evidence — `docs/_review/t16/`
measurements.md; comparison image AlignUI Link Button | Untitled link | RSSB link (light, plus RSSB dark); card footer before/after (light/dark, 1280/390); card subtle before/after in dark.

## Report
API change, colours/contrast, examples added, tests changed, exact check commands and results, screenshot paths, open questions, any token proposal.
