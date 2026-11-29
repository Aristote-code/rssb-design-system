# E4: patterns, rules first (two batches, run one after the other)

User (2026-11-29): "increase the page patterns, especially the rules, because the don'ts when you're vibe coding, the don'ts matter the most… find a way of fixing every prompt someone is giving you into the layouts that we have, and making sure that things don't go far from the layouts… cover all the patterns… all the tools RSSB have… consistent, not all over everywhere. Document the do's, the don'ts, how the prompt will be working, how the MCP, skill and CLI will make sure those things are enforced."

Read first: `wave-e-plan.md`, `wave-e-audit.md` (sections 2, 3, 5, 6), `wave-d-common.md`, `AGENTS.md`, `DESIGN.md`, the Page layouts page (`docs/app/components/page-layouts/`), the existing pattern entries (form-wizard, lookup, master-detail, auth-layout, error-page, print-document, confirmation) and `specs/app-shell.md`. Non-component pages are listed through `GUIDES` in `docs/lib/nav.ts` (E2 added it); a pattern that is a composition (no new registry component) can be a guide page, but give it a `specs/<id>.md` so agents and checks find it — decide the cleanest mechanism with `check:docs` / `specs --check` and report it.

## Every pattern page has, in this order
1. One line: what the screen is for, and the **layout** it uses (L1–L12 link).
2. A live RSSB example inside AppShell, shown with `DesktopFrame` (1280 zoomed) plus a 390 phone example.
3. **Don'ts first and longest** (at least 8 per pattern): each a concrete, checkable sentence, tagged `lint`, `render` or `review`, and naming the rule id the checker will use (e.g. `pattern/list-no-pagination`). Draw from `wave-e-audit.md` section 6 and make them specific to the pattern.
4. Do's (short), anatomy (which components, in which order), states (loading, empty with illustration, error, no results, permission denied), breakpoint behaviour, writing (sentence case, rw/fr length), accessibility.
5. "Prompts this pattern answers": 5+ example prompts.

## Batch E4a (patterns 1–7)
list / queue page (L2) · record detail (L3, with tabs vs section nav decision) · review & decide (L4: per-document Drawer, final decision Modal, maker-checker with what changed + Timeline decision log, work-gated Approve with visible reason) · dashboard (L6: member, employer, staff variants) · settings (L7) · first-run / empty (L8) · long sectioned form (L5 with SectionNav, autosave status in ActionFooter start).

## Batch E4b (patterns 8–15, then the guides)
appointment booking (SlotPicker) · reconciliation / compare applicants · payment flow (mobile money: review, waiting on the phone, receipt) · monthly declaration / bulk upload (page-level: upload, validate, fix errors, review, submit, confirmation) · statements & reports (period choice, chart + table, export, print) · single-task flow (life certificate) · support / call-centre member record (lookup → record with notes thread) · task-list hub (registration with TaskList).

Then three guide pages (Patterns group, top of the list):
- **Patterns overview & rules**: the global Don'ts that apply to every screen (the full list from audit section 6, each tagged and with its rule id), how to choose a pattern, the one-layout rule, `RSSB-GAP`.
- **Prompt → layout guide**: the intent catalogue (audit section 5, extended to 50+ prompts covering every RSSB product), grouped by product; for each: layout, pattern, key components. The resolution procedure an agent must follow: 1) find the closest intent; 2) take its layout and pattern; 3) build only from listed components; 4) if nothing fits, the closest + `RSSB-GAP`, never a new layout; 5) run the checker. Plus how to rewrite a vague prompt into this form (worked examples: "make a nice dashboard for employers" → L6 employer dashboard with these parts).
- **How rules are enforced**: what the CLI (`rssb check`, `rssb fix`), the MCP (`rssb_find_layout`, `rssb_check_code`, …) and the skill do with these rules, which rules are static/render/review, CI usage. Write it to match `t30-rssb-checker-brief.md` (E5 builds it; mark the commands as "the checker" without promising features E5 won't build — keep it to the brief's deliverables).

Also update `AGENTS.md` ("How to build with it": step 0 = find the intent in the Prompt → layout guide and use its layout) and keep `check:docs` green.

## Rules
Only builder: port 3403 (E4a) / 3404 (E4b), `NEXT_DIST_DIR=.next-e4a` / `.next-e4b`, tests `--jobs 1` with `AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`, clean up at the end, leave port 3310 alone, never commit. `/usr/bin/git` and `/usr/bin/python3` may fail (Xcode licence): use `/Library/Developer/CommandLineTools/usr/bin/git` and node. Pattern pages need a test each (render, centring, axe, 390, no console errors) — follow how existing pattern tests do it. Screenshots in `docs/_review/e4a/` or `e4b/`. Report as wave-d-common.md says.

## Added for E4b after the E4a review (boss)
- **Follow the E4a mechanism exactly**: `PatternDocPage` + `_patterns/shell.tsx` (`Screen`, `Phone`, `patternSource`) + GUIDES entry + top-level `specs/<id>.md` (Don'ts rows `| text | tag | \`pattern/…\` |`) + one-line `patternTest(id, {layout, title})` test. Read `docs/components/docs/PatternDocPage.tsx`, `docs/scripts/tests/_pattern.mjs` and one E4a page (e.g. `docs/app/components/review-and-decide/`) before starting.
- **Fix 1 (card titles)**: on the Dashboard pattern the "Recent declarations" table card title renders larger than the chart card title beside it. All card titles in one view must use the same style (the Card/TableToolbar title, highlight-medium for your own). Fix it and check every E4a and E4b page for the same mismatch.
- **Fix 2 (switch side)**: Page layouts L7 puts the switch after its label; `switch.md` rule 4 says switch first, label after. Make L7 follow switch.md.
- **Fix 3 (stat cards)**: make `stat-card.md`, Page layouts L6 and the Dashboard pattern say the same: at most 4 StatCards for member/employer dashboards, at most 6 for staff.
- Then the AGENTS.md step 0 and the three guide pages as already written above.
