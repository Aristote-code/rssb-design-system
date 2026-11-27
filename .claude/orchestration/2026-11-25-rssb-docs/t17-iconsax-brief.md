# T17 — local extract of app.iconsax.io

Quality over speed. You cannot ask the user questions: decide, and report decisions.

## Why
The user asked: "https://app.iconsax.io/ can you extract this whole site please I need it". The RSSB design system uses Iconsax icons (free pack in `~/Downloads/iconsax-free`, licence notes in `ICONS-LICENSE.md`). Extract the site the same way AlignUI and Untitled were extracted (T14): a complete local reference of the app's interface and its publicly available content, indexed so later work checks the local copy.

## Tools
- extract-site skill: `~/.claude/skills/extract-site` (read SKILL.md, PLAYBOOK.md), headed Chromium; and the T14 tools in `reference/_tools/` (`extract-site-lite.ts`, `catalogue-core.mjs`, `alignui-*.mjs`, `untitled-*.mjs`) — copy and adapt into `reference/_tools/iconsax-*.mjs`; never edit the others.
- Playwright: `PLAYWRIGHT_PATH=/Users/ariga/.claude/skills/extract-site/node_modules/playwright`.
- The site is a Nuxt SPA (no useful sitemap). Discover routes from its navigation, links and router (the `_nuxt` bundles' route table).

## Scope and hard limits
- Public, signed-out pages and states only. **No sign-in, no account creation, no Stripe/checkout flows, no cookies or tokens from the user's own browser, never the user's Chrome, no clipboard.**
- **Paid content stays out.** Iconsax sells Pro icons. Do NOT bulk-download, scrape or save the artwork (SVG/PNG/JSON paths) of Pro / locked / paid icons, even if the browser receives it. For icons the site offers free and signed-out, you may record the catalogue (name, category, style, free/pro flag, tags) and save screenshots of the browsing UI; do not mass-save icon SVG files from the site — the RSSB system already has the free pack locally (`~/Downloads/iconsax-free`). If the site's terms or robots forbid automated access to any part, skip that part and record it.
- No downloads of files the site offers as downloads (zips, Figma files, fonts).
- Be gentle: at most 2 browsers, a pause between pages, stop on rate limiting.

## Capture (into `reference/iconsax/`, gitignored)
1. Every public route: extract-site output (DOM, computed styles, screenshots desktop/390, tokens), light and dark if the app has a theme toggle.
2. The app's interface as a design reference: the icon grid, search, filters (style: linear/outline/bold/bulk/broken/twotone etc., categories), icon detail panel / modal (open states), copy/size/colour/stroke controls, pricing and plan cards, empty/no-results states, toasts, header/nav, footer. For each, a screenshot and an anatomy file (reuse the catalogue anatomy format: sizes, gaps, type, colours, radius, shadows, hover/focus deltas).
3. Catalogue metadata: a `catalogue.json` of icon names, categories, styles available and free/pro status as the public UI shows them (no artwork). Note which RSSB `docs/scripts/icon-list.json` names map to which Iconsax names, and which RSSB icons are bulk/linear there.
4. `reference/iconsax/INDEX.md` + `index.json` (routes, states, what each folder holds, status ok/partial/blocked + why), and add an Iconsax section to `reference/README.md` (append; don't rewrite other sections).

## Rules
- Everything under `/Users/ariga/Documents/rb-design-system/reference/` (check `git check-ignore reference/iconsax/x`). Never commit, push or deploy it.
- Don't touch RSSB docs, tokens, components, the 3310 server, or other workers' files (a worker is editing button.tsx and card files).
- Scratch files prefixed `t17-` in the session scratchpad.

## Report
Routes found and captured (status per route), what was skipped and why (login, paid, terms), counts and size on disk, the icon-name mapping summary, how to look things up, time taken.
