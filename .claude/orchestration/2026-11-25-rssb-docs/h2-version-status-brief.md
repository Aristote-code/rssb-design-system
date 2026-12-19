# H2 — Version, changelog and visible status (audit B2 + M2)

Source: `docs/_review/g1-fresh-audit/AUDIT.md` (B2, M2, and §4 "Get started" row). The owner approved the fix order.

## Goal
A developer can tell which version of the system they copied, what changed since, and which components are safe to use. All of this is visible on the docs site.

## Build
1. **Version: one source.** The root `package.json` `version` (0.1.0) is the system's version. `SITE.version` in `docs/lib/nav.ts` (now a hand-typed "v0.1") reads it, or is checked against it by a test, so the two can't drift. Show it as `v0.1.0`.
2. **`CHANGELOG.md`** at the repo root, Keep a Changelog style:
   - `## [0.1.0] - 2026-12-15`: a short, factual summary of what the first release contains. Get counts from the code: components by group, patterns, page layouts, foundations, tokens, the checker (CLI, MCP, skill), email and text messages, and the Helper. No marketing.
   - `## [Unreleased]`: what changed today:
     - the README now has one install story;
     - the internal working files are no longer in the repository (HISTORY.md moved to `handover/`);
     - DESIGN.md label-to-field is `space-4` and dialog padding is `space-24`;
     - stale "not in the system" lines are fixed (Select → Combobox; Input type date/time/file → DatePicker, TimeInput, FileUpload).
     Read `git diff` to confirm each item.
3. **Release checklist:** `RELEASING.md` at the root. It gives the steps to cut a version: update CHANGELOG, bump the root version, run `npm run verify`, commit, tag `vX.Y.Z`, push the tag. Say what is breaking and how deprecation aliases are kept for one release. Keep it short.
4. **Copied files carry their version.** When `rssb add` (and `rssb init`) copy a file, they write a one-line header comment with the system version and the source path, for example `// RSSB design system v0.1.0 · docs/registry/ui/button.tsx · copied by rssb add`.
   - Use the right comment syntax for .ts, .tsx, .css and .cjs.
   - Don't duplicate the header on `--force`; replace it.
   - Add `rssb version` (or show the version in `rssb --help`) and a way to see which copied files are older than the repository's version. A `rssb status`-style listing is enough.
   - Add tests in the checker's test suite.
   - Update `/installation` "Keep up to date" and `AGENTS.md` to match. `check:docs` checks the commands named there.
5. **Status, visible:**
   - The sidebar shows a small status badge for any item whose spec-meta `status` is not `approved` (today, Announcement is draft). Use the RSSB Badge from the registry, at its small size.
   - The component page header (`ComponentDocPage`) shows the same badge next to the title, plus one plain line under it, for example "Draft: not for products until it is approved." That is production wording: no "yet", no "proposed".
   - Approved items show nothing (no noise).
6. **New pages in Get started:**
   - **Status** (`/status`): a table generated from spec-meta of every component and pattern, with its status, group and link. A filter or sort is nice but optional.
   - **Changelog** (`/changelog`): renders `CHANGELOG.md`, so the site and the file are one source.
   - Both appear in the sidebar's Getting started group after Installation. They're picked up by search, llms.txt and the markdown twins like every other page. Follow how the existing pages register: never edit shared files by hand where a generator exists.
7. **Wording:** production docs voice (short, plain, no draft or Figma provenance). See the `AGENTS.md` writing rules and `DESIGN.md`.

## Rules
- You are the only agent running. Don't start other agents.
- Use your own dev server on port 3330 with `NEXT_DIST_DIR=.next-h2`, and stop it when done. Never start, stop or test against the owner's preview on 3310. Restore `docs/tsconfig.json` from my working copy afterwards. I just cleaned its include list, so do NOT `git checkout` it: save a copy before you start and copy it back.
- Component tests: run only what you touched, with `VERIFY_BASE=http://localhost:3330` (for example `npm run test:components -- --only <id>` and any test you add). The full `npm run verify` uses 3310, so run its steps individually against 3330 instead:
  - `specs -- --check`
  - `check:docs`
  - `test:lint-usage`
  - `test:checker`
  - `validate:tokens`
  - `check:contrast`
  - `build`
  - `check:export`
  - `check:llms -- --no-build`
- Never print environment values. No `pgrep -fl`, `ps e`, or anything else that prints command lines with their environment. Don't read `docs/.env.local`.
- No commits and no tags. I'll tag v0.1.0 when the owner says to commit.
- Don't touch `docs/app/figma/**` (paused, uncommitted work).

## Done when
- Every item above is built.
- The checks listed above pass, with output quoted.
- There are screenshots (from 3330) of: the sidebar showing Announcement's badge, Announcement's page header, `/status`, `/changelog`, and an `rssb add` run showing the header line in the copied file.
- `docs/_review/h2-version-status/REPORT.md` lists the files changed, the commands run with their results, and anything left out with the reason.
