# T14 — full local extracts of AlignUI v1.2 docs and Untitled UI React components

Quality over speed. You cannot ask the user questions: decide, and report decisions.

## Why
Workers keep opening alignui.com and untitledui.com to measure things, which is slow and inconsistent. The user wants both reference sites extracted **in full** onto this machine, with the tools they gave us, so every later task checks the local copy instead. Their words: "instead of going there back and forth checking… extract the whole of them. I gave you the necessary tools to do that."

## Tools (the user's)
- **extract-site** skill: `~/.claude/skills/extract-site` (read `SKILL.md` and `PLAYBOOK.md` first). `./bin/extract-site <url> --out <dir> --name <slug>`; HEADED Chromium (never `--headless`). It writes DOM, computed styles, screenshots, tokens, assets per page. Existing single-page extracts are in `/Users/ariga/Documents/rb-design-system/reference/alignui/` and `/reference/untitledui/` — look at one to see the output shape.
- Playwright for the supplementary catalogue pass: `PLAYWRIGHT_PATH=/Users/ariga/.claude/skills/extract-site/node_modules/playwright` (headed Chromium).
- REA (`npx -y rea-agents@latest …`, CLI only, never `rea setup`) is optional if a page's bundle needs inspecting. See `~/.claude/projects/-Users-ariga-Documents/memory/rea-reverse-engineering-mcp.md`.

## Scope
- **Worker A — AlignUI**: every page under `https://www.alignui.com/docs/v1.2/` (foundations, every UI component, hooks/utilities, getting-started pages). Discover routes from the sidebar nav (the existing `reference/alignui/ui-button/dom/*.html` lists ~57 `/docs/v1.2/` links; confirm on the live nav, include anything collapsed). Output root: `reference/alignui/` (keep the existing folders; add one folder per route, slug = path after `v1.2/` with `/` → `-`).
- **Worker B — Untitled UI**: every page under `https://www.untitledui.com/react/components/` (267 in the sitemap), `/react/docs/` (9) and `/react/application-ui` index. Sitemap: `https://www.untitledui.com/sitemap.xml`. Skip `/react/marketing/` (699 marketing sections) — list them in `MARKETING-ROUTES.txt` only, for a later pass. Output root: `reference/untitledui/`. Also check whether Untitled UI's free React components are published as an open-source repository (e.g. `github.com/untitleduico/react`); if it exists and its licence allows local reference use, shallow-clone it to `reference/untitledui/source/` (read-only reference; note the licence in the index). Same check for an official AlignUI open-source starter → `reference/alignui/source/`.

## Per page, capture
1. The extract-site output (DOM, computed styles, screenshots, tokens). If its full motion capture makes a page take far longer than needed, you may skip motion phases (docs pages have little motion) — say what you skipped.
2. **Catalogue pass** (your own Playwright script, the thing later agents actually read): for every example/demo block on the page:
   - title (the heading above it) and its description text;
   - a tight screenshot of the rendered preview, light (and dark where the site has a theme toggle) at 1440 wide, plus a 390-wide page screenshot;
   - the example's **code** — click the Code tab/toggle or read the code block, save as `<example-slug>.tsx.txt`;
   - computed anatomy of the rendered component: bounding box sizes of the control and its parts (label, hint, icon, box), font size/line height/weight/colour, gaps (distance between parts), padding, border width/colour, radius, shadow, and the same on `:hover`/`:focus-visible` where you can trigger them. Save as `<example-slug>.anatomy.json`.
   - the page's prose (props tables, usage rules, accessibility notes) as `content.md`.
3. Respect the sites: one page at a time per browser (or at most 3 parallel pages), a short pause between pages, public pages only, no logins, never the user's own Chrome, no clipboard, no account actions, no downloads of paid/Pro files. Pages that are Pro-only or blocked: record them as such in the index, don't work around it.

## Index (required)
- `reference/<site>/INDEX.md`: one row per page — route, title, group/category, folder, number of examples, example titles, status (ok / partial / blocked + why).
- `reference/<site>/index.json`: the same, machine-readable, with each example's paths (screenshot, code, anatomy).
- `reference/README.md` (shared; Worker A writes it, Worker B adds its section): what is here, how to look things up (e.g. `grep -ril "checkbox" reference/*/INDEX.md`, open `<page>/catalogue/<example>.anatomy.json`), and that this folder is local-only (gitignored, third-party content, never published or copied into the RSSB docs).

## Rules
- Everything goes under `/Users/ariga/Documents/rb-design-system/reference/` (gitignored). Never commit, push or deploy it. Check `git check-ignore reference/x` before you start.
- Scratch scripts in the session scratchpad with prefix `t14-a-` / `t14-b-`; reusable catalogue script may live at `reference/_tools/` (shared by both workers — Worker A creates it, Worker B may copy it into `_tools/untitled-*.mjs`; never edit the other's file).
- Do not touch the RSSB docs, tokens, components or the dev server on 3310.
- Resumable: skip pages already captured fully, so a re-run continues where it stopped. Log progress to `reference/<site>/.progress.log`.
- Long runs: run batches in the background and keep going; check every page result for blank screenshots, empty code files or missing examples (dark-mode toggles, lazy-loaded previews, tabs) and re-capture those.

## Acceptance
- Every route in scope is in INDEX.md with status; ≥95% ok.
- For the components the RSSB system has or plans (button, badge, checkbox, radio, switch/toggle, input, textarea, select, dropdown/menu, search, OTP/pin, avatar, card, empty state, loading/progress/skeleton, dialog/modal, accordion, pagination, table, sidebar/navigation, breadcrumbs, link, tabs, tooltip, toast/notification, stepper) the catalogue has screenshots, code and anatomy for every example — spot-check 5 by opening the files and say which.
- Report: counts (pages, examples, screenshots, code files), size on disk, routes partial/blocked and why, what you skipped, time taken, how to look things up, open-source repos found (licence).
