# Wave E: complete, consistent, enforced (user, 2026-11-29)

User's words (summary): make everything work perfectly and improve the DS. A checker that goes into everything and makes sure everything uses tokens. Many more page patterns, and above all their RULES, because "the don'ts matter the most when vibe coding". Find a way to turn any prompt into one of our layouts so output never drifts from them. Re-check every component: all canonical ones must exist. Use IMISANZU (`imisanzu-inventory.md`, Figma `F1tX8Qw1e3zbrN1VJxX3jI` page `323:2752`) to understand what RSSB tools need, but do NOT copy it: fit it into real, consistent UX patterns. Cover every pattern and every RSSB tool. There is no side menu on desktop: add it. ONE THING AT A TIME (the Mac freezes otherwise). No live app to test the checker on yet; one may come "in the days coming".

## Queue (strictly one at a time; each reviewed and logged before the next)

| # | Item | Who | Output |
|---|---|---|---|
| E1 | **Audit**: canonical component coverage (Untitled, AlignUI local extracts, plus Carbon / GOV.UK / Material / Polaris knowledge) and RSSB tool coverage (IMISANZU inventory + RSSB products: pensions, occupational hazards, medical scheme/CBHI, maternity, Ejo Heza, employer declarations and payments, member self-service, back-office review). List every missing component, every missing pattern/page layout, every inconsistency between our pages. Read-only. | researcher | `wave-e-audit.md` |
| E2 | **App shell and page layouts**: AppShell (side navigation on desktop, collapsible to rail, Drawer on tablet/phone, BottomNavigation option for member apps, TopBar, content area, skip link, landmarks), and the canonical page layouts every screen must use: list/queue page, record detail, review & decide, form/wizard, dashboard, settings, empty first-run, auth, error. | worker | components + Patterns pages |
| E3 | **Missing components** from E1 (one batch, or several in sequence). | worker | per AGENTS.md Done list |
| E4 | **Patterns, rules first**: every RSSB flow from E1 as a pattern page built from the E2 layouts. Each page: when to use, the layout it uses, anatomy, live RSSB example, **Don'ts first and longest** (each Don't names the lint/checker rule that catches it, or states it is a review-only rule), then Do's, writing rules, rw/fr. Plus a **Layout catalogue / "prompt → layout" guide**: intent phrases ("show my claims", "approve a case", "register employees") mapped to exactly one layout + pattern, and what to do when a prompt fits none (pick the closest, never invent a new layout). | worker (batches) | Patterns section, `specs/patterns/*.md`, AGENTS.md block |
| E5 | **T30 checker kit** (`t30-rssb-checker-brief.md`): CLI + MCP + skill. Checks everything uses tokens and components, pattern/layout conformance, Don'ts as rules, prompt→layout resolution (`rssb_find_layout`), auto-fix. Proof without a live app: run it on our own docs and on deliberately faulty RSSB screens rebuilt in code from IMISANZU frames (before/after report). | worker | `checker/` package, docs page |
| E6 | **Release**: full verify, commit, push, Netlify + Vercel. | boss | live |

## Standing rules
All of `wave-d-common.md` applies. Decisions are made from canonical UX and the DS rules; IMISANZU is evidence of needs only.
