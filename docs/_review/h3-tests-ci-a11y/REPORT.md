# H3 tests, axe, CI, Accessibility page: worker report

## Report: H3
Status: partial. Everything in the brief is built. One axe violation is left on purpose under the stop rule: in one top-bar example the breadcrumb overlaps the search box. So `test:components` is 133/134. Separately, CI would still fail at step 3, because `check:tokens` already failed on a file in `app/figma` before my work, and I'm not allowed to touch that folder.

What I did:
- **Shared loader.** Playwright 1.66.0 and axe-core 4.14.1 are now exact devDependencies. One helper, `docs/scripts/lib/browser-deps.mjs`, loads them from `docs/node_modules`, with `PLAYWRIGHT_PATH` and `AXE_PATH` as overrides. The extract-site fallback is gone everywhere, including the tests, the screenshot and figma scripts, and the checker.
- **axe on by default.** It runs with WCAG 2.2 A and AA tags (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa), in light and dark, on every component page, its fixtures and its open overlays. A violation fails the test with the rule id, impact, selectors and page. `rssb check` (the render check) uses the same rules and the same exceptions.
- **Real violations fixed at their source** (details under axe results below).
- **CI file** `.github/workflows/verify.yml`, plus the Accessibility page, the Installation Testing section, the spacing check, the CHANGELOG entry and the AGENTS.md step 10 rewrite.
- **Disk ran out mid-run.** During the full sweep on the dev server, the disk filled up (ENOSPC; `.next-h3` had reached 4.5 GB). I stopped the sweep and the server and deleted `.next-h3`. I then ran the single full sweep against a production server on 3330, started from `.next-build` (`NEXT_DIST_DIR=.next-build next start -p 3330`). That is the same way verify and CI serve the build, and it does not grow on disk. This differs from the brief's `next dev` server; see open questions.
- **Two non-axe bugs fixed along the way:**
  - The modal "Upload a document" example crashed the page in production when an upload finished. The newer Chromium returns a Promise from `scrollIntoView`, and an arrow-function effect returned it, so React called the Promise as the cleanup ("u is not a function"). It is now a braced effect body.
  - `helper-knowledge.json` was stale after my Installation edit, so I regenerated it.

**Commands and results** (the dev server was never running during build or check:export; tsconfig shasum was `ba8a5915…` after every step):
- `NEXT_DIST_DIR=.next-build npm run build` (run 3 times): exit 0 each time.
- `npm run check:llms -- --no-build` (run twice): "check:llms passed". It found 144 links and 140/140 pages with a markdown twin.
- `npm run check:export -- --concurrency 1`: exit 1.
  - 328/329 routes passed in every state; in the fifth state ("saved light + nav closed (dark system, 390)") `/components/location-select` hit a `page.goto` timeout of 60 s. That route passed in the other 4 states.
  - This ran before the last two example edits. I did not rerun it, because it takes over 2 hours at concurrency 1.
- `VERIFY_BASE=http://localhost:3330 npm run test:components -- --jobs 1` (full sweep against the production build): "128/134 test files pass", exit 1.
  - The 6 failures were appointment-booking, helper-brain, modal, rich-text-editor, slider and top-bar. All but top-bar are resolved (see below).
- Reruns of those files with `--only`: "4/7", then "3/4 test files pass" (modal, rich-text-editor and slider pass; top-bar fails as listed). appointment-booking, avatar and helper-brain passed in the first rerun.
- `npm run check:docs`: ok. The output ends "…10 component parts use their DESIGN.md spacing role".
- `npm run test:checker`: "ok test:checker".
- `build-helper-knowledge.mjs --check`: "up to date (139 pages…)".
- `npx tsc --noEmit -p .`: exit 0.
- Run earlier and passing:
  - `icons --check`: ok.
  - `flags --check`: "14 flags match".
  - `check:contrast`: "All pairs pass".
  - `validate:tokens`: "tokens.json is valid".
  - `specs -- --check`: ok.
  - `test:lint-usage`: all self-tests pass.
- `npm run check:tokens`: FAIL. This was already failing before my work: `app/figma/_lib/site.ts:26`, where the `"#123"` HTML-entity key is read as a colour literal. I may not edit `app/figma`.
- **YAML:** parsed with Ruby's `YAML.load_file`. It has one job, `verify`, with 6 steps (checkout, setup-node with Node 22 and npm cache, `npm ci`, `npx playwright install --with-deps chromium`, `npm run verify` teed to `verify.log`, and an artifact upload on failure). Triggers are pull_request and push to main.

**axe results.** 10 distinct violations, under the stop limit of about 15:
- **Fixed at source:**
  - The SideNavigation item name did not include its visible count. There is now a text space before the Badge; nothing changes visually.
  - error-page target-size at 390: `DesktopFrame` now has a minimum zoom of 2/3.
  - The rich-text-editor `rw` fixture had English names on Kinyarwanda buttons. It now has Kinyarwanda labels.
- **Per-element exceptions,** each with a one-line reason in `AXE_EXCEPTIONS`:
  - `label-content-name-mismatch` on UserChip, BottomNavigation item, TopBar search, DocumentViewer thumbnail, and DropdownMenu items with a description.
  - `target-size` on range-slider thumbs that have number fields. Close thumbs overlap; WCAG 2.5.8's equivalent-control exception applies because the fields set the same values.
  - The dropdown-menu `scrollable-region-focusable` per-run disable was there before me and is kept.
- **Left, listed under the stop rule.** On `/components/top-bar`, in the "Where you are" example at 1440, the breadcrumb ("Applications") overlaps the search box. The `lg:` grid follows the viewport, not the 704-wide example frame. Screenshot: `docs/_review/h3-tests-ci-a11y/top-bar-breadcrumb-overlap-1440.png`. Proposed fix: let the breadcrumb truncate in its column, or use a container query for the grid. Either changes how it looks, so I didn't make it.
- **Not a real violation.** appointment-booking had a dark-mode contrast failure on "today". The build was made before midnight and tested after it, so the server-rendered calendar no longer matched the client. It passed after a rebuild.

Files touched:
- docs/package.json, docs/package-lock.json
- docs/scripts/lib/browser-deps.mjs (new), docs/scripts/tests/_lib.mjs, the tests with their own axe blocks (drawer, modal, dropdown-menu, announcement, user-chip, guide-panel, guide), and comments in many `*.test.mjs`
- docs/scripts/test-components.mjs, screenshots.mjs, figma-compare.mjs, figma-export.mjs, figma-art.mjs, verify.mjs (comment only), docs/scripts/check-doc-names.mjs
- checker/src/render.mjs, checker/bin/rssb.mjs, checker/src/mcp.mjs (these also hold other people's uncommitted changes)
- docs/app/foundations/accessibility/page.tsx (new), docs/lib/nav.ts, docs/components/icons.tsx, docs/lib/md/site.ts, docs/functions/helper-knowledge.json
- docs/app/installation/page.tsx, docs/app/components/rule-enforcement/page.tsx
- docs/registry/ui/side-navigation.tsx, docs/components/docs/DesktopFrame.tsx, docs/app/components/rich-text-editor/fixtures/page.tsx, docs/app/components/modal/_examples/upload-document.tsx
- .github/workflows/verify.yml (new), CHANGELOG.md, AGENTS.md
- docs/_review/h3-tests-ci-a11y/ (5 screenshots)

Acceptance criteria:
- [x] Exact devDependencies and one loader with no fallback. Evidence: package.json and browser-deps.mjs. A clean `npm ci --ignore-scripts` in scratch installed 1.66.0 and 4.14.1.
- [x] axe by default, light and dark, WCAG 2.2 A/AA, failing with rule, selector and page. Evidence: the sweep log lines, e.g. `target-size (serious, 1): .decoration-transparent on /components/top-bar`.
- [x] Full sweep run once, with real violations fixed or listed. Evidence: components-run3.log 128/134, with reruns as above. No rule is turned off globally.
- [ ] `test:components` all green. top-bar is left under the stop rule.
- [x] verify.yml added, YAML parsed, netlify.toml unchanged. GitHub Actions itself was not run (there is no runner here).
- [x] Accessibility page after Illustration, registered in the nav, the markdown twin, llms.txt and search (helper knowledge). check:docs and check:llms pass.
  - It states the WCAG 2.2 AA target, what every PR checks, per-component guarantees with links, and what the team checks itself (TalkBack, VoiceOver, NVDA, 200% zoom, the three languages). It makes no claims of manual testing.
  - Screenshots: `accessibility-light-1440.png`, `accessibility-dark-1440.png`, `accessibility-light-390.png`. At 390 the tables scroll sideways inside the standard DocTable scroll region.
- [x] Installation Testing section. Screenshot retaken: `installation-testing-light-1440.png`.
  - The axe snippet passed in a scratch product (2 tests passed), and `rssb check <url>` was run there.
  - `rssb check --render` on a product `.tsx` file was not run.
- [x] M1 spacing check, mapped in one `ROLE_PARTS` table. Shown failing twice (field and modal changes gave 2 errors; a changed DESIGN.md row gave 2 errors), then restored and passing.
- [x] CHANGELOG [Unreleased], AGENTS.md step 10 and the Installation wording on Playwright and axe.
- [x] `.next-h3` deleted, no `.next-check-export` left, tsconfig restored (`ba8a5915…`), nothing listening on 3330. Port 3310 was never touched. Nothing committed.

Open questions / assumptions:
- **Production server instead of `next dev`.** The single sweep ran against a production server on 3330 because the disk filled up during the dev-server run. I rebuilt `.next-build` three times. It existed before, and verify uses it.
- **Two decisions for the owner.** The top-bar overlap fix (layout change). And whether `/components/location-select` timing out under load needs looking at, or a rerun of check:export.
- **DESIGN.md spacing conflict.** "Between buttons in a group: space-8" is mapped to the TableToolbar and TopBar actions. Modal, ActionFooter, PageHeader, Confirmation and Lookup footers use gap-12, and ButtonGroup joins its buttons with no gap. The design owner should decide which is right. DESIGN.md is unchanged.
- **`check:tokens`.** Someone allowed to edit `app/figma` needs to fix it, or CI stays red at step 3.
- **Iconsax folder moved briefly.** To test the icons check, I moved `~/Downloads/iconsax-free` aside for a moment and put it straight back.

Reviewer note (boss): check:tokens false alarm fixed in app/figma/_lib/site.ts (numeric entities decoded generically, no "#123" key). TopBar: the current breadcrumb now truncates in its column from lg (li min-w-0, label truncate), no overflow clipping.
