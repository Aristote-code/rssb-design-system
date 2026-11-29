# E2: rule decisions, AppShell, skip link, layout catalogue

Read first: `wave-e-plan.md`, `wave-e-audit.md` (sections 3 and 4), `wave-d-common.md` (all rules apply), `AGENTS.md`, `DESIGN.md`, and the specs of side-navigation, top-bar, bottom-navigation, page-header, action-footer, form-wizard, document-item, modal, drawer, badge, button.

User (2026-11-29): "I did not see a side menu on the desktop." The side menu component exists, but no full page puts SideNavigation + TopBar + content together, so nobody sees it. The user wants everything consistent, canonical and better than IMISANZU (evidence of need only).

## 1. Rule decisions (boss-decided; write each as a rule change with its example, per AGENTS.md "Changing the rules")
1. **Member apps:** below 1024 they use BottomNavigation and the TopBar has no Menu button (no drawer). Staff and employer apps use the SideNavigation Drawer below 1024. Fix `side-navigation.md` rule 2 and `top-bar.md` rule 1 to say so.
2. **Page title and the one `h1`:** the PageHeader title is the page's `h1` and its look (feature-bold 24/32) is the product page title. TopBar `title` is a heading only on a screen with no PageHeader (e.g. a phone sub-screen); otherwise the TopBar carries no `h1`. Fix `DESIGN.md` type table (heading-3 is for public/marketing pages, not product page titles), `top-bar.md` rule 2, `page-header.md` rule 1.
3. **Work-gated actions:** "never disable submit to signal missing input" stays. The one carve-out: an action gated by work that must be finished first (Approve until every document is reviewed; Upload until a file is chosen) may be disabled IF a visible reason sits next to it ("2 of 3 documents reviewed"). Put the carve-out in DESIGN.md and reference it from button, document-item and modal (and remove "nothing blocks Approve" contradictions).
4. **Review surfaces:** per-document review happens in a Drawer (the case stays in view); the final Approve / Reject / Request changes decision is a Modal. Write it in drawer.md and modal.md (one line each) — E4's review-and-decide pattern will expand it.
5. **Status badge:** dot (`showDot`) in lists and tables; icon (`showIcon`) on record pages and headers. One line in badge.md and list-row-card.md.
6. **Wizard footer:** "Save and exit" lives in the FormWizard header; the ActionFooter holds Back + Continue only. Make action-footer.md and form-wizard.md agree.
7. Empty `docs/scripts/spec-meta/_planned.json` (every item exists).

## 2. AppShell (new component, group "layout")
- Composes SideNavigationProvider + SideNavigation + TopBar + `<main id="main" tabIndex={-1}>`; reuse them, never fork their styling.
- `variant`: `staff` (collapsible rail with saved preference, app switcher allowed), `employer` (no collapse), `member` (SideNavigation from 1024; BottomNavigation below 1024; no Menu button; `pb` clearance for the bottom bar), `public` (no navigation, TopBar only, footer slot).
- **SkipLink** (new small component, or a part of AppShell; decide and report): first focusable element, "Skip to main content" (rw/fr via `text`), visible on focus, moves focus to main.
- One `<main>`, landmarks named uniquely, focus to main heading on route change (document the pattern; provide a hook if simple).
- Scroll model: page scrolls, side panel sticky (z tokens only). Breakpoints only sm/md/lg.
- Examples (RSSB, many, centred via ExampleWidth; the shell examples render inside a framed preview of a realistic height, never a second real `<main>` on the docs page — use the same technique other pages use to avoid duplicate landmarks): claims officer queue (staff), employer portal (employer), member app at 1440 and 390 (member), public statement verification (public), collapsed rail, Kinyarwanda.
- Spec, meta (approved), fixtures, tests (keyboard: skip link first then nav then main; drawer below 1024 for staff; bottom nav for member at 390; collapse persists; axe), lint clean.

## 3. Layout catalogue page (Patterns group, "Page layouts")
One page that lists L1–L12 from `wave-e-audit.md` section 3: for each, a small live thumbnail built from real components inside AppShell, when to use it, the components it is made of, the breakpoint behaviour, and **Don'ts first**. Include the rule: every screen uses exactly one of these layouts; when a prompt fits none, use the closest and leave an `RSSB-GAP` marker; never invent a layout. (E4 will add one full pattern page per layout; this page is the index and the rule.)

## Rules
Only builder: one dev server on port 3401 (`NEXT_DIST_DIR=.next-e2`), tests `--jobs 1` with `AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`, clean up at the end (stop server, `git checkout HEAD -- docs/tsconfig.json`, remove the dist dir), leave port 3310 alone. Never commit. Run the wave-d-common checks plus the tests of every component whose spec you changed. Screenshots in `docs/_review/e2/` (AppShell staff 1440 light/dark, collapsed rail, staff 390 drawer open, member 390 with bottom nav, skip link focused, layout catalogue page). Report as wave-d-common.md says, listing each rule change with file and line.
