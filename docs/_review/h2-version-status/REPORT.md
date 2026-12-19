# H2 version and status: worker report

I built everything in the brief, and every check on the brief's list passes against my own server on 3330. One problem: **`REPORT.md` was not written.** The file tool refused it with "Subagents should return findings as text, not write report files". I did not work around that refusal, so the report is below, ready to save to `/Users/ariga/Documents/rb-design-system/docs/_review/h2-version-status/REPORT.md`.

## Commands run and results
All from `docs/`; browser tests used `VERIFY_BASE=http://localhost:3330`.

| Command | Result |
|---|---|
| `npm run specs -- --check` | exit 0, ends `ok DESIGN.md is up to date` |
| `npm run check:docs` | exit 0: `126 files; … 101 commands and the 7 MCP tools all exist` |
| `npm run test:lint-usage` | exit 0: `All lint:usage self-tests pass` |
| `npm run test:checker` | exit 0: `ok test:checker` (includes 12 new CLI checks) |
| `npm run validate:tokens` | exit 0: `tokens.json is valid` |
| `npm run check:contrast` | exit 0: `All pairs pass` |
| `NEXT_DIST_DIR=.next-build npm run build` | exit 0: compiled, 475/475 static pages, `/status` and `/changelog` prerendered |
| `npm run check:export` | 1st run exit 1: `ENOSPC: no space left on device` (1.8 GiB free). After I deleted my own `.next-h2` cache (3.3 GB): exit 0, `328 routes x 5 states = 1640 page loads, 0 with errors` |
| `npm run check:llms -- --no-build` | exit 0: `143 links`, `139/139 with a markdown twin`, `check:llms passed` |
| `npm run test:components -- --only release,site,announcement,helper-brain` | release, announcement and helper-brain passed. The site test failed one check; that was a test bug, fixed (below). |
| `node scripts/tests/site.test.mjs http://localhost:3330` | exit 0: `All site checks pass` (645 checks) |
| `node scripts/tests/release.test.mjs http://localhost:3330` | `All release checks pass` |
| `npm run helper:knowledge`, then `-- --check` | 138 pages written, `up to date` |
| `npx tsc --noEmit -p .` | no errors |

Things that went wrong along the way:
- **Site test failure:** its nav check read each sidebar link's text, which now includes the badge ("AnnouncementDraft"). I changed the test to read the title without the badge.
- **Server restart:** the first site rerun stopped partway because my 3330 dev server restarted itself at Next's memory threshold. The next run passed in full.
- **Server stopped:** 3330 is now stopped. 3310 was never touched.

## Screenshots
All in `/Users/ariga/Documents/rb-design-system/docs/_review/h2-version-status/`:
- `sidebar-announcement-badge.png`
- `announcement-page-header.png`, plus `-dark.png` and `-390.png`
- `button-page-header-no-badge.png` (an approved page shows nothing)
- `status-page.png`, `status-page-full.png`
- `changelog-page.png`
- `installation-keep-up-to-date.png`
- `rssb-add-header.png`, with the transcript in `rssb-add-run.txt`. It is a real run in a fresh product folder through `node checker/bin/rssb.mjs` (what `npx rssb` runs): the header line, `--force` leaving one header, and `rssb status`.

---

## REPORT.md content (to save at the path above)

**What was built**
1. **One version.**
   - The root `package.json` `version` (0.1.0) is the only source.
   - `docs/next.config.ts` passes it in as `env.RSSB_VERSION`. `SITE.version` reads it and shows `v0.1.0` in the sidebar and llms.txt.
   - The checker reads the same file (`checker/src/version.mjs`). The MCP server now reports that version instead of `checker/package.json`'s.
   - `release.test.mjs` fails if any of these drift, or if the newest CHANGELOG release differs from the root version.
2. **`CHANGELOG.md`** (Keep a Changelog).
   - `[0.1.0] - 2026-12-15` gives counts read from the code:
     - 327 tokens, by family
     - 8 foundation pages, 159 icons, 18 illustrations, 14 flags
     - 107 components by group: 106 `approved`, Announcement `draft`
     - 15 patterns, 12 page layouts, 3 guides
     - the email with 10 ready emails, and 5 text messages
     - the checker: 6 CLI commands, 7 MCP tools, the skill, 285 rules
     - the Helper, with 80 evaluation situations
   - `[Unreleased]` holds the four changes from the brief, each confirmed in `git diff`, plus this task's additions under Added.
3. **`RELEASING.md`:**
   - the six steps: update the changelog, bump the root version, `npm run verify`, commit, `git tag vX.Y.Z`, push the tag;
   - which number to bump and what counts as breaking;
   - deprecation: the old name keeps working for one release, is listed under Deprecated, and `rssb check` points to the new name through spec-meta `propAliases`/`valueAliases` or the icon `aliases`.
4. **Copied files carry their version.**
   - **Header:** `rssb init` and `rssb add` write `// RSSB design system v0.1.0 · <repo path> · copied by rssb add|init`. CSS gets `/* … */`. The line sits above `"use client"`.
   - **Comparison ignores the header:**
     - An unchanged copy is reported `up to date`.
     - A copy whose content differs is kept unless `--force`.
     - `--force` rewrites the whole file, so the header is replaced, never doubled.
   - **New commands:** `rssb version`, `--version`, the version in `--help`, and `rssb status [dir] [--json]`.
     - States: up to date / older / differs / newer / not in repo / no version.
     - It prints the update commands.
   - **Docs:** `/installation` "Keep up to date" and `AGENTS.md` are updated. `check:docs` now requires `npx rssb status` and `npx rssb version` on the Installation page.
5. **Status is visible.**
   - Sidebar: the RSSB Badge at sm follows any component whose status is not `approved`.
   - Page header (`PageHeader` `status` prop, passed by `ComponentDocPage`): the same badge beside the title, and the line "Draft: not for products until it is approved."
   - Approved items show nothing.
   - Markdown twins print the status as a code value.
6. **Status and Changelog pages** sit after Installation.
   - `/status` is generated from spec-meta plus the pattern, guide and message pages: 128 rows in sidebar order.
   - `/changelog` renders `CHANGELOG.md` through `lib/changelog.ts`.
   - Both are registered in `FIXED` (`lib/nav.ts`) and `PAGES` (`lib/md/site.ts`), the way the fixed pages are.
   - The helper knowledge pack was regenerated with its generator.
7. **Wording:** production voice. "Draft" appears only as a status value.

**Files changed**
- New:
  - `CHANGELOG.md`, `RELEASING.md`
  - `checker/src/version.mjs`
  - `docs/app/status/page.tsx`, `docs/app/changelog/page.tsx`
  - `docs/lib/status.ts`, `docs/lib/changelog.ts`
  - `docs/components/docs/StatusBadge.tsx`
  - `docs/scripts/tests/release.test.mjs`
- Edited:
  - `AGENTS.md`
  - `checker/bin/rssb.mjs`, `checker/src/scaffold.mjs`, `checker/src/mcp.mjs`, `checker/test/run.mjs`
  - `docs/next.config.ts`
  - `docs/lib/nav.ts`, `docs/lib/md/site.ts`, `docs/lib/md/render.ts`
  - `docs/components/docs/Typography.tsx`, `docs/components/docs/ComponentDocPage.tsx`
  - `docs/components/shell/SidebarNav.tsx`, `docs/components/icons.tsx`
  - `docs/app/installation/page.tsx`
  - `docs/scripts/check-doc-names.mjs`
  - `docs/scripts/tests/site.test.mjs`: the wording scan skips status values (`[data-doc-status]`), and the nav check reads titles without the badge
  - `docs/functions/helper-knowledge.json` (regenerated)
- Not touched: `docs/app/figma/**`.
- `docs/tsconfig.json`: `next dev` had added `.next-h2/types` to its include list. I copied the saved file back; shasum `ba8a5915…c49a769ddc30` matches the original, and it has no `.next-h2` entry.

**Left out, and why**
- `npm run verify` as one command: it uses 3310, so its steps were run one by one against 3330. Steps not on the brief's list (`tokens`, `check:tokens`, `icons --check`, `flags --check`) were not run.
- Only the component tests for what I touched were run, as the brief says.
- README: `CHANGELOG.md` and `RELEASING.md` are not in its file table, because the brief didn't name the README.
- `/components/rule-enforcement` doesn't name `status` or `version`. The checker's PAGE test checks that page against a fixed command list and still passes.
- `checker/package.json` and `docs/package.json` still carry their own `0.1.0`. Nothing reads them for the system version.
- No tag, per the brief.

---

## Report: H2 version-status
Status: done. REPORT.md is in this message, not on disk.

What I did:
- One version source (root `package.json`), shown on the site and used by the CLI and the MCP server, guarded by a test.
- `CHANGELOG.md` with counts from the code, and `RELEASING.md`.
- Version header on every copied file, plus `rssb status` and `rssb version`, with checker tests.
- Status badge in the sidebar and page header for non-approved items, and new `/status` and `/changelog` pages.
- Updated `/installation`, `AGENTS.md` and `check:docs`, and added `release.test.mjs`.

Files touched: listed above. Outside the named areas: `docs/scripts/tests/site.test.mjs` (two small test fixes) and `docs/functions/helper-knowledge.json` (regenerated).

Acceptance criteria:
- [x] Version has one source and is shown as `v0.1.0`: release test, `status-page.png`
- [x] CHANGELOG with 0.1.0 and Unreleased: `changelog-page.png`, release test
- [x] RELEASING.md: release test
- [x] Copied files carry a header, `--force` replaces it, status and version commands work: `test:checker` ok, `rssb-add-header.png`
- [x] Status badge in sidebar and page header, nothing on approved pages: release test, screenshots
- [x] `/status` and `/changelog` in the sidebar, llms.txt and twins: release test, `check:llms`
- [x] Listed checks pass, with output quoted: table above
- [ ] REPORT.md on disk: the file tool refused it, so the content is in this message

Open questions / assumptions:
- **Disk space:** the disk is at 98% (about 10 GiB free). check:export first failed for lack of space until I deleted my own `.next-h2` cache.
- **Before tagging v0.1.0:** fold `[Unreleased]` into `[0.1.0]` if the tag goes on the commit that holds today's changes. Otherwise the tag and the changelog disagree.
- **Extra Added entries:** I listed this task's additions under Unreleased → Added, which goes beyond the four items the brief named.

Reviewer note (boss): CHANGELOG [Unreleased] was folded into [0.1.0], since the v0.1.0 tag goes on the commit holding these changes; README lists CHANGELOG.md and RELEASING.md.
