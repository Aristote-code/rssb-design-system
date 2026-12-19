# H3: reproducible tests, axe by default, CI, Accessibility page, spacing-rule check

Audit `docs/_review/g1-fresh-audit/AUDIT.md`: B3, the "Accessibility foundation page" and "Testing guide plus CI" rows of §2, and the check half of M1. Read `AGENTS.md` first (the verify steps, how tests find Playwright and axe).

## Why
A developer team cloning the repository cannot run the tests: Playwright and axe-core are not dependencies (the tests borrow `~/.claude/skills/extract-site/node_modules/playwright`), axe is skipped unless `AXE_PATH` is set (`docs/scripts/tests/_lib.mjs`), and nothing runs `verify` on a pull request. The component pages claim WCAG, but nothing enforces it by default and no page states the target.

## Build

1. **Dependencies.** Add `playwright` and `axe-core` to `docs/package.json` devDependencies, exact versions (no `^`), installed with npm so `docs/package-lock.json` updates. Use the Playwright version the tests already run against if it is current; Chromium only.
2. **Resolution order.** Every script that loads Playwright or axe (`_lib.mjs`, `test-components.mjs`, `verify.mjs`, `screenshots.mjs` and the others that read `PLAYWRIGHT_PATH`/`AXE_PATH`) loads the local `docs/node_modules` copy first. `PLAYWRIGHT_PATH` and `AXE_PATH` stay as overrides. The extract-site fallback is removed. One shared helper, not a copy per file.
3. **axe by default.** axe runs on every page the component tests load, with WCAG 2.2 A and AA rules (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), in light and dark. A violation fails the test with the rule id, the selector and the page.
   - Run it across all component tests once (`npm run test:components -- --jobs 1` against 3330). Fix the real violations at their source (registry component, docs chrome or page). 
   - Stop rule: if more than about 15 distinct violations appear, or a fix would change how a component looks, do not fix those: list them in the report (rule, selector, page, proposed fix) and leave the rest passing. No axe rule may be switched off globally; a per-element exclusion needs a one-line reason in code and in the report.
4. **CI.** `.github/workflows/verify.yml`: on `pull_request` and on `push` to `main`. ubuntu-latest, Node 22, `npm ci` in `docs/`, `npx playwright install --with-deps chromium`, `npm run verify`. Cache npm. Verify must run unchanged on a clean Linux box: check every step for something that only exists on this Mac (the Iconsax folder is optional by design; anything else that is not must be fixed or made optional with a clear message). Upload test screenshots or failure output as an artifact on failure if the scripts write any. Do not change `netlify.toml`. You cannot run GitHub Actions here: validate the YAML (parse it) and say so in the report.
5. **Accessibility foundation page** at `/foundations/accessibility`, in Foundations after Illustration, on the same page frame as the other foundation pages (look at `docs/app/foundations/spacing/page.tsx`). Production voice, little text, AlignUI/Untitled presentation, no FAQ. It states:
   - the target: WCAG 2.2 AA;
   - what every pull request checks, true to the code: axe on every component page in light and dark, the contrast check of every token pair and component colour state in both themes, the keyboard, focus and target-size tests, `rssb check` rules;
   - what the system guarantees per component (focus ring, keyboard, names, target size, reduced motion) with links to the tokens and components that carry it;
   - what a product team still checks on its own screens: a screen-reader pass (TalkBack on Android, VoiceOver on iOS and macOS, NVDA on Windows), zoom to 200%, real content in Kinyarwanda, French and English;
   - Do not claim any manual or screen-reader testing that was not done.
   Register it the way the other foundation pages are (nav, markdown twin, llms.txt, search). `check:docs` and `check:llms` must pass.
6. **Testing section on `/installation`** (short): how a product team runs `rssb check` and adds axe to its own tests, linking to the Accessibility page.
7. **M1 check: spacing rules against the components.** Add a check (in `scripts/check-doc-names.mjs` or a new step `verify` runs) that reads the `DESIGN.md` spacing role table and, for each row that names a component part (label to field: Field; between buttons in a group: ButtonGroup; card and dialog padding: Card, Modal; and any other row that maps to a registry file), asserts the registry source uses that token's class. The mapping lives in one small table in the script. A failing row prints the row, the file and the class found. Prove it fails by changing a value temporarily, then restore.
8. **CHANGELOG.md**: add the changes under `[Unreleased]` (replace its "No changes since 0.1.0." line). `AGENTS.md` verify step 10 and `/installation`: update the Playwright and axe wording to match.

## Rules
- One server: `NEXT_DIST_DIR=.next-h3 npx next dev -p 3330`. Never start, stop or test against port 3310 (the owner's preview). Run verify steps one by one with `VERIFY_BASE=http://localhost:3330`; never `npm run verify` as a whole here (step 10 uses 3310).
- Save `docs/tsconfig.json` before starting the dev server and copy it back at the end (`next dev` adds its dist folder to `include`); never `git checkout` it. Its shasum now is `ba8a59157385f75e3fdf6d26d9a0c49a769ddc30`.
- The disk has about 10 GiB free. Delete your own `.next-h3` when you finish. Do not delete `.next`, `.next-build` or anything you did not create.
- Do not touch `docs/app/figma/**`. No commits, no tags, no push.
- No draft, proposed, audit or Figma wording on rendered pages.
- Screenshots of the Accessibility page (light, dark, 390 wide) and the Installation Testing section into `docs/_review/h3-tests-ci-a11y/`.

## Report
Your file tool will refuse a report file: return the report as your final message, and I will save it to `docs/_review/h3-tests-ci-a11y/REPORT.md`. Include: every command run with its result line; the axe violations found, fixed and left (with reasons); the CI file; files changed; checks not run and why.

## Done means
- `npm ci` then the tests work in `docs/` with no env vars and nothing outside the repository.
- axe runs by default and the component tests pass on 3330 (or the left-over violations are listed under the stop rule).
- `.github/workflows/verify.yml` exists and parses.
- `/foundations/accessibility` is live in the sidebar, twin and llms.txt; `check:docs`, `check:llms`, `test:lint-usage`, `test:checker`, `specs -- --check`, build and `check:export` pass.
- The spacing check exists, passes, and was shown failing once.
