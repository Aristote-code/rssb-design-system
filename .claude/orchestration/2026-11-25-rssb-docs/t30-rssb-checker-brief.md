# T30: RSSB UI checker and prototyping kit (MCP + skill + CLI)

User (2026-11-28): "The sole reason I built this design system": RSSB already has many existing designs that are faulty and look bad, and there is no time to redesign them from scratch. Devs must have **no excuse**. Build an **MCP, a skill and a CLI** that work in two stages:

1. **Check stage (existing designs):** check a UI against the RSSB design system, show what is wrong and what the improvement looks like, and **apply the fixes**. Earlier user decision: fixes are applied directly, with no approval step (memory: rssb-design-system-project); still show a before/after report.
2. **Prototype stage (new work):** used while prototyping, so new screens are built from RSSB components and tokens from the start, and drift is caught as it happens.

Reference for spirit: the `unslop` skill (`~/.claude/skills/unslop/`, CC BY 4.0: credit it if any text is adapted): audit with a signs list → decide how much to change → fix layer by layer (spacing, colour, icons, copy, type, layout, details, motion) → screenshot before/after. Ours is not taste-based: **the RSSB DS is the rulebook**.

Starts after the DS is released (queue: D10 charts → D11 extras → release → T30). One builder at a time.

## What already exists to build on (do not rebuild)
- `docs/scripts/lint-usage.mjs`: the static linter (colour literals, raw px, off-scale classes, unknown props/values per spec, raw elements a component replaces, icon rules, a11y names). Its fixtures are in `test-lint-usage.mjs`.
- `specs/*.spec.json` (machine specs), `specs/*.md` (good/bad examples), `DESIGN.md`, `AGENTS.md`, `tokens/tokens.json`, `docs/registry/ui/*.tsx`, the Tailwind preset, `llms.txt` and the markdown twins on the deployed site.
- The per-component tests (`docs/scripts/tests/*.test.mjs`), which measure rendered heights, contrast and focus in Playwright, and axe.

## Inputs to support (to be confirmed with the user)
- **Code** (React/Tailwind or plain HTML/CSS repos): static lint + rendered check.
- **Live URL or local dev server:** render with Playwright, measure computed styles against tokens (colours snapped to nearest token, spacing off-scale, heights vs size parity, radius, type scale, contrast, focus rings, touch targets, axe), screenshot.
- **Screenshot only:** vision review against the rules, then rebuild in RSSB components (like unslop's "rebuild as static HTML").
- **Figma:** read-only via the REST key (X-Figma-Token header only, GET only, never edit Figma); map styles to tokens.

## Deliverables
1. **Core engine** (`checker/` package, Node, no paid AI API): rules = existing lint rules + rendered rules + DS-derived rules generated from spec.json/tokens. Output a findings JSON: `{rule, severity, where (file:line | selector | figma node), found, expected token/component, fix}`.
2. **CLI** `rssb` (npx-able): `rssb check <path|url>`, `rssb fix <path>` (codemods: literal → token class, raw `<button>` → `<Button>`, off-scale spacing → nearest, icon library → `<Icon>`), `rssb report` (HTML before/after report with screenshots and a score), `rssb init` (sets up tokens.css + preset + cn + AGENTS.md in a product), `rssb add <component>` (copies the registry file, shadcn-style). CI mode: exit codes + GitHub annotations.
3. **MCP server** (stdio): tools like `rssb_check_code`, `rssb_check_url`, `rssb_check_screenshot`, `rssb_fix`, `rssb_get_component` (spec + source + examples), `rssb_find_component` (intent → component), `rssb_get_tokens`, `rssb_scaffold_screen` (prototype a screen from a description using RSSB patterns). Resources: DESIGN.md, specs, tokens.
4. **Skill** `rssb` (Claude skill, plus an AGENTS.md block for Cursor/Codex): two modes.
   - *Check & fix:* look (screenshot) → run the checker → audit list → apply fixes in order (tokens/colour → spacing/size parity → components replace raw → icons → type → copy/writing rules → a11y) → re-render and compare → report.
   - *Prototype:* start from patterns and components, never invent; run the checker after each screen.
5. **Docs page** on the DS site: "Check your UI" (install, CLI, MCP config, skill), with a live example of a faulty RSSB screen before/after.
6. **Proof:** run it on real faulty RSSB screens (from the user: Figma frames or app URLs) and show the before/after report.

## Open questions for the user
- ANSWERED 2026-11-28: existing designs are mostly **live apps and code**. Prioritise code repos (static lint + codemods) and live URLs (rendered check), then screenshots; Figma is lowest priority.
- Which apps/repos to use as the proof run: ask the user when T30 starts.
- Distribution: private npm/GitHub package, or just in this repo?
