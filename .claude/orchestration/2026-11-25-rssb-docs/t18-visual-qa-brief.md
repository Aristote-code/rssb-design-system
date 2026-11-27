# T18 — automated visual QA (`npm run qa:visual`)

Quality over speed. You cannot ask the user questions: decide, and report decisions.

## Why
The user: "instead of you going yourself to check in the browser… I feel like there are lots and lots of mistakes that you're not seeing… things which really pass you without checking." Today's tests check what we told them to (heights, contrast, keyboard, centring); everything else depends on someone's eye, and the eye missed a card footer 12px in from the content edge and a badge 32 tall where the references stop at 28. Build machine checks that catch that class of visual mistake on every example, with evidence a human can see.

## Shared ground (both workers)
- Harness: Node + Playwright, reusing `docs/scripts/tests/_lib.mjs` (`loadPlaywright`, `open`, `routes`, `components`, `base`). Pages render examples inside `[data-preview-frame]` (see `docs/components/docs/ComponentPreview.tsx`) with titled blocks; every example is wrapped by `ExampleWidth`. The "On this page" rail gives each example its id.
- Matrix: every component and foundation page (and component fixtures pages) × 1440 and 390 × light and dark. Static: no hover needed except where a rule says so.
- **Findings format (shared, both workers write it):** `docs/_review/qa/findings.json` is the merged result (one array). Each finding: `{ id, rule, severity: "error"|"warn", page, example (block id or null), viewport: 1440|390, theme: "light"|"dark", selector, message, measured, expected, crop: "docs/_review/qa/crops/<id>.png" }`. Each worker writes its own part file (`findings-sweep.json`, `findings-parity.json`) and the report script merges them.
- **Report:** `docs/_review/qa/report.html` (self-contained, opened locally, never published): summary counts by rule and severity and page, then each finding with its crop (the element boxed in red, 24px of context), message, measured vs expected. Plus `report.md` for agents.
- Commands in `docs/package.json`: `qa:visual` (sweep + parity + report; exits 1 on any `error` finding not in the allow list), `qa:sweep`, `qa:parity`, `qa:baseline` (update approved screenshots), `qa:diff`. Allow list: `docs/scripts/qa/allow.json` — each entry `{rule, page, example, reason}`; reasons must be real (e.g. the decided 40px menu item height). Start EMPTY; report everything; the boss decides what is allowed.
- Code in `docs/scripts/qa/`. Output in `docs/_review/qa/` (PNGs gitignored by the existing `docs/_review/**/*.png` rule; keep JSON/HTML/MD).
- Do NOT fix the findings. The point of this task is the detector and the report. The boss reviews the report with the user first.
- Own dev servers (never touch or restart 3310; the user stopped it): worker A `PORT 3361`, `NEXT_DIST_DIR=.next-qa-a`; worker B `PORT 3362`, `NEXT_DIST_DIR=.next-qa-b` (`cd docs && NEXT_DIST_DIR=… npx next dev -p …` in the background). Stop them at the end, remove their `docs/tsconfig.json` lines, delete the dist dirs. Long runs go in the background.
- **Prove each rule works**: a small fixture page or injected DOM per rule with a known-bad case it must flag and a known-good case it must not (put self-tests in `docs/scripts/qa/self-test.mjs`, runnable as `npm run qa:self-test`). In particular it must flag the two known misses: a link/footer label 12px in from its card's content edge, and a badge taller than the reference maximum.

## Worker A — the sweep + screenshot baselines
Rules (each with a clear rule id, severity, tolerance and message):
1. `align-edge` — within an example, sibling text blocks/controls that share a container's content box should share a left (start) edge within 1px; flag a text/control start edge that sits 2–16px off the container's content edge or off the edge most siblings share (the card footer case). Ignore intentional indents (list markers, nested groups with their own container, icons before labels — measure the label box, not the icon).
2. `grid-4` — paddings, gaps, margins between siblings and component heights not on the 4px grid (allow 1px borders: compare outer and inner boxes).
3. `gap-consistency` — repeated siblings (options in a group, items in a list, cards in a row, examples' rows) with uneven gaps (> 1px variance).
4. `text-clip` — text cut off without an intended ellipsis, overflowing its box, overlapping another element, or a single word on its own line in a control label; `scrollWidth > clientWidth` on non-scroll elements.
5. `overlap` — boxes of interactive elements or text that overlap each other unintentionally.
6. `focus-ring` — Tab through each example: every focusable element shows a visible ring (outline or box-shadow present, ≥ 2px, contrast ≥ 3:1 against the frame background) that is not clipped by an `overflow: hidden` ancestor.
7. `target-size` — interactive targets < 24×24 (error) and < 40 tall on the 390 run (warn), excluding inline text links inside sentences.
8. `h-scroll` — horizontal page or frame overflow at 390.
9. `token-only` — computed `font-size/line-height/font-weight`, `color`, `background-color`, `border-color`, `border-radius`, `box-shadow`, `gap`, `padding` of elements inside previews must match a token value (read the resolved values of every `--rssb-*` variable from `:root` in that theme; type styles from `rssb-classes.json`/tokens). Flag any value not in the token set.
10. `contrast-rendered` — text contrast measured on the actual rendered colours (with opacity/alpha composed over the real ancestor background), ≥ 4.5:1 normal text, ≥ 3:1 large text and disabled-exempt per WCAG; respect the documented disabled exemption.
11. `console` — console errors/warnings on any page (re-use what tests do, but as findings).
Screenshot baselines (`qa:baseline`, `qa:diff`): per example per viewport per theme, an element screenshot of the preview frame into `docs/_review/qa/baseline/` (gitignored PNGs) with a manifest (`baseline.json`: hash, size, date). `qa:diff` re-shoots and writes a side-by-side + pixel-diff image for anything that changed beyond a small threshold (animations disabled, fonts loaded, caret hidden). Make runs deterministic (reduced motion, `document.fonts.ready`, fixed clock where loading delays exist).

## Worker B — reference parity by numbers
For each RSSB component that has a reference (`reference/alignui/INDEX.md` and `reference/untitledui/INDEX.md` lookup tables; anatomy files `*.anatomy.json` in each page's `catalogue/`):
1. Build a mapping file `docs/scripts/qa/parity-map.json`: RSSB component + size/variant → reference examples (AlignUI and Untitled) + which parts to compare (control height, padding x/y, label type size/line/weight, icon size, gap control→label, label→hint, option spacing, radius, border width, focus ring width/offset). Start with every component that exists in RSSB (Button, Badge, Checkbox, Radio, Switch, Input, Textarea, Select, Search field, OTP, Dropdown menu, Avatar, User chip, Card, Empty state, Spinner, Progress bar, Skeleton-n/a, Error summary, Field).
2. Measure the same parts on the RSSB fixtures pages in the browser (same method as the anatomy files: `getBoundingClientRect` + computed styles).
3. Compare: for each measure, the RSSB value vs the reference range (min–max across AlignUI and Untitled). Flag `parity` findings: `error` when RSSB is outside the range by more than a tolerance (2px for sizes, one type step for type) AND no decided reason exists; `warn` within tolerance. Record decided departures in `docs/scripts/qa/parity-decisions.json` seeded from the plan's decisions (for the boss to confirm, not as allow-list): e.g. menu items ≥ 40 (target size), Badge sizes 24/28 with 14px (no 12px style), Empty state md title 24, controls 36/40/48 (RSSB size parity), user chip 48 tall. Each decided departure is still REPORTED (severity `info`) so it stays visible.
4. Output `findings-parity.json` and a `parity-table.md` (component × measure: AlignUI | Untitled | RSSB | verdict).

## Rules
- Preset/docs conventions don't apply to the QA scripts themselves (they are tooling), but keep them readable and commented.
- Don't edit components, pages, tokens or other tests. `docs/package.json` (scripts entries only) and `.gitignore` (if a new ignore is needed) are the shared-file exceptions; coordinate: worker A adds `qa:sweep`, `qa:baseline`, `qa:diff`, `qa:self-test`, `qa:visual`, `qa:report`; worker B adds `qa:parity`. Worker A owns `report` and the merge; worker B writes only its own part file and `parity-*` files.
- Do NOT add `qa:visual` to `npm run verify` yet — the boss does that after the user has seen the first report.

## Report (each worker)
Rules/measures implemented (with tolerances), self-test results, the first full run's counts by rule/severity/page, the 10 most serious findings with crop paths, run time, how to run each command, open questions.
