# G1: Fresh-eyes audit of the RSSB design system (read-only)

## Why
The owner is about to hand this design system to the whole developer team. It was built fast, piece by piece. They want someone with fresh eyes to audit it as a real design system before that happens:
- What a mature design system has that this one is **missing** and should have now.
- What is **not aligned**: inconsistent, imprecise, out of step between files, or arranged badly.
- **How the pages are arranged and read:** information architecture, page order, page structure, naming.

You have no history with this project on purpose. Judge it as a developer team lead and a design-system lead would on day one. Do not assume anything is right because it exists.

## What it is
- Repository: `/Users/ariga/Documents/rb-design-system`. Start with `README.md`, `AGENTS.md`, `DESIGN.md`, `tokens/tokens.json`, `specs/`, `checker/`, `docs/` (a Next.js 15 docs site with Tailwind 3.4).
- Component sources are in `docs/registry/ui/`; page metadata is in `docs/scripts/spec-meta/`; the docs pages are in `docs/app/`.
- Users: RSSB (Rwanda Social Security Board) product teams building member and employer portals in Kinyarwanda, English and French. The style reference is AlignUI and Untitled UI. Local extracts of both are in `reference/`; never open their live sites.
- Ignore `docs/app/figma/` (an internal export route) and the `docs/_review/` folders except as evidence of intent. Figma work is paused.

## What to audit
1. **Completeness against mature systems.** Compare with Untitled UI, AlignUI, Carbon, Polaris, Atlassian, GOV.UK and Material, using what you know of them and the local extracts.
   - Foundations: colour, type, spacing, grid and breakpoints, elevation and layers, motion, radius, iconography, illustration, dark mode, density, data visualisation, accessibility, content and voice, localisation (three languages, long Kinyarwanda strings).
   - Components and patterns an RSSB product team will need but cannot find.
   - Developer docs: installation, theming, token formats, versioning and release notes, changelog, contribution, component status, deprecation, browser support, testing.
2. **Consistency and precision.**
   - Every component page should have the same sections in the same order, with the same naming and depth.
   - Props and values should be named consistently across components (size names, variant names, boolean names, event names).
   - The registry source, `specs/*.spec.json`, `specs/*.md` and the rendered page should agree with each other.
   - Every number and token named on a page should match `tokens.json`.
   - Code examples should copy, paste and work as written.
   - Accessibility claims should be checkable.
   - Look for empty or thin pages, placeholder text, broken links and dead nav entries.
3. **Arrangement.** Sidebar groups and order, page titles, the overview and getting-started path, how a new developer finds the right component, patterns versus components versus templates, and search.

Sweep with scripts rather than reading every page by hand. For example, list each page's section headings and diff them, compare spec props against registry props, and grep for placeholder words. Then look closely at a sample of pages in a browser (desktop, mobile width and dark).

## How
- **Read-only.** Change no project file. The only files you write are your report and evidence in `docs/_review/g1-fresh-audit/`.
- You may run the existing checks to gather evidence: `npm run specs -- --check`, `npm run check:docs`, `npm run lint:usage`, `node ../checker/bin/rssb.mjs check …`, `npm run validate:tokens`, `npm run check:contrast`. Do not run `npm run verify`, the build, the export or the whole test batch.
- Use your own docs server: from `docs/`, run `NEXT_DIST_DIR=.next-g1 npx next dev --port 3330`. **Never start, stop or use the server on port 3310.** If `next dev` edits `docs/tsconfig.json`, restore it with git. Stop the server by port at the end and delete `.next-g1`.
- You are the only agent on this Mac; use one browser at a time.
- Never print process listings with their environment (no `pgrep -fl`, no `ps e`). Never open or print `docs/.env.local`.
- Budget is tight: the account is close to its weekly limit. Be efficient: use scripts for sweeps, take few but telling screenshots, and don't read files you don't need.

## Report: `docs/_review/g1-fresh-audit/AUDIT.md`
Plain words, for the owner and a developer lead. Keep it short.
1. **Verdict in five lines:** is it ready to hand to developers, and what must happen first.
2. **Missing:** a table of what is missing (foundation, component, pattern, doc or process), why a team needs it, the priority (must have before handover / soon / later), and which reference system has it.
3. **Not aligned:** findings ranked Blocker / Major / Minor. Each finding gives its evidence (file:line, URL or screenshot path), what is wrong, and the fix in one line. Group repeated findings, for example "14 pages miss the Accessibility section: …".
4. **Arrangement:** the current sidebar as it is, your proposed one beside it, and why.
5. **The order to fix things in:** the next steps, in order, sized in rough effort.

Put screenshots in `docs/_review/g1-fresh-audit/shots/`. End your final message with a short summary: the counts per severity, the top five issues, and the path to AUDIT.md.
