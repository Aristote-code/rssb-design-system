# G6: an Installation page under Getting started, and four leftovers

## Part A: Installation (the owner's request)

Owner (2026-12-01): "all the installings of the MCPs … I think you should put them under the section of get started. Under introduction you should put a place of installation, showing how to install everything, how even to install the components, if they are npm, also how to do all those stuff."

Today the setup steps are scattered: the checker's install, `rssb init`, `rssb add`, the MCP configuration and the skill sit on a Patterns page (`/components/rule-enforcement`, "How rules are enforced"); tokens, the preset and each component's files are in every component page's install steps (`docs/components/docs/InstallSteps.tsx`); `AGENTS.md` has "Set up a product"; the Introduction's "How to start" points at none of them. Someone new cannot find one place that says "do this, then this".

### What to build
A new page **Installation** at `/installation`, the second item of the "Getting started" group in the sidebar (after Introduction), in search, the sitemap, llms.txt and with a markdown twin like every docs page. It is the one place that says how to set everything up, in the order a person does it. Sections (sentence case, short, each with copyable commands; use the docs' own blocks: `CodeBlock`, `PackageTabs`, the steps list):

1. **Before you start**: what a product needs (read the real requirements from the code: Node version from `checker/package.json`, React, Next or another framework if the components need one, Tailwind CSS 3.4, TypeScript optional), and that the design system lives in the RSSB repository, which the team must have beside the product (it is not on the public npm registry). Say this plainly: it is the answer to "is it npm?".
2. **Set up a product**: the quick way with the CLI (install the checker from the repository path, `npx rssb init`: say exactly what it writes), then **the same by hand** for teams who will not use the CLI (tokens.css before Tailwind, the preset as the only preset, DM Sans, `cn`). Both must end in the same state; verify that by reading what `init` really does (`checker/src`), not from memory.
3. **Add a component**: `npx rssb add <id>` and what it copies (the component file, the files it needs, its npm packages); by hand: the "Installation" steps on every component page. Say honestly how components are delivered: **copied into the product as source, not imported from a package**, why (the product owns the code, agents and people can read it, the checker verifies it is unchanged), and what "unchanged" means (`AGENTS.md`).
4. **Icons**: the Icon component and its data file, and the licence in two lines with a link (`ICONS-LICENSE.md`): inside RSSB products only.
5. **Set up your AI tools**: this is the part the owner named.
   - **The MCP server** (`rssb mcp`): what it gives an agent (list the real tools from `checker/src`), then the configuration **for each client the team uses, one tab or block each**: Claude Code (the `claude mcp add` command and the `.mcp.json` form), Claude desktop app, Cursor (`.cursor/mcp.json`), VS Code (`.vscode/mcp.json`), Codex (`config.toml`), and a generic block for any other MCP client. Each block must be the real format for that client: check each format before you write it; if you cannot verify one, leave that client out and list it in your report rather than guess.
   - **The skill**: where it comes from (`checker/skill/SKILL.md`), where it goes, what it does, in three lines.
   - **Editors without skills**: the `AGENTS.md` block (`checker/skill/AGENTS-block.md`) that `rssb init` writes.
   - How to check it worked: one command or one question to ask the agent, and what a good answer looks like.
6. **Check your work**: `rssb check`, `rssb fix`, `rssb layout` in one short block, and a link to "How rules are enforced" for the detail.
7. **Keep up to date**: what to do when the design system changes (copy the generated files again or rerun the command: say which, from the code).
8. **For designers**: one short paragraph: nothing to install; the docs site and the Figma file (do not name a Figma file or link that does not exist on the site today).

### Then remove the duplication
- **How rules are enforced** keeps its subject (the rules, who catches what, the CLI and MCP reference tables) and **links to Installation** for setup: no second copy of the install commands or the MCP configuration there.
- **Introduction → How to start** begins with "Install it: see Installation", then the reading order it has.
- Every component page's install steps keep their per-component files and gain one line at the top linking to Installation for the once-per-product setup, if they repeat it today; do not print the once-per-product steps on 100 pages.
- `AGENTS.md` "Set up a product" stays (agents read it) and must say the same thing as the page: check them against each other.
- A check so they cannot drift: extend `check:docs` (or the site test) so every command on the Installation page is one the CLI really has (read the commands from `checker/bin/rssb.mjs` / `checker/src`), and so the MCP tool names on the page are the server's real tools.

### Rules of the page
- Docs pages are production: no "new", "draft", "coming soon". If something cannot be done yet (for example installing from a package registry), do not mention it on the page; list it in your report as a decision for the owner.
- Every command on the page has been run by you in a scratch product folder (outside the repository, in your scratchpad) and seen to work, or it does not go on the page. Report which you ran.
- Plain words, sentence case, British spelling; the reader may be a designer, a developer or an agent.

## Part B: four leftovers from the review of G5 (do these first; they are small)

a. **Solid badge, the missing tones.** You may add three semantic tokens to `tokens/tokens.json` (the design lead decides it): `bg-success-strong` = `{success-800}`, `bg-warning-strong` = `{warning-800}`, `bg-neutral-strong` = `{neutral-700}`, each with its dark value chosen so white text on it passes 4.5:1 in dark too, usage "The fill of a solid Badge of that tone". Follow the file's conventions (`validate:tokens`, `PROPOSALS.md`, `npm run tokens`), update the usage notes G5 listed (`bg-error`, `text-on-error`, `bg-primary`, and `text-secondary` on `bg-primary-subtle`), make all five tones work in `appearance="solid"`, remove the `RSSB-GAP` note, and extend the badge test and `check:contrast` pairs.
b. **"From RSSB"** on the employer dashboard is lighter than the other section titles on that page: one section-title style per page (`global/mixed-card-titles`); fix it where the section title comes from.
c. **DocumentItem to-upload in dark**: its fill is the same colour as the card behind it, so the row disappears. Give it a fill that separates in dark (check `bg-subtle` against the surfaces it sits on in both themes; if no existing token separates, use the hairline edge in dark only, and say so).
d. **Link cards in server-rendered examples lose their chevron** (the header cannot detect the client-side CardTitle). Fix the detection so the chevron shows wherever a link card is drawn.

## House rules
As `g4-components-brief.md`: the dev server at http://localhost:3310 is the owner's preview (use it to look; never start, stop or restart it); browser tests against ONE production build of your own per round (`NEXT_DIST_DIR=.next-g6`, port 3330), files one at a time, 10 minutes at most each; run `tsc` and the static checks before building; restore `docs/tsconfig.json`; remove `.next-g6` at the end; never `npm run verify`, `check:export` or the `test:components` batch; never wait silently on a hung run. One browser at a time; you are the only agent running. No commit, push or deploy. Git: `/Library/Developer/CommandLineTools/usr/bin/git`. No Figma, no Mobbin, no secrets or environment values on a command line; never run a process listing that prints command lines with their environment. Do not touch `docs/_review/icons-pilot/`.

## Checks, in `docs/`
`npx tsc --noEmit -p .`; `npm run tokens`, `validate:tokens`; `npm run specs` and `--check`; `check:tokens`; `check:contrast`; `check:docs`; `lint:usage` on what you changed; `rssb check` on the examples; `test:lint-usage`; `test:checker`; on the production build: badge, document-item, card, dashboard, rule-enforcement, the test that covers install steps, preview-centre, site (which must now find `/installation`, its markdown twin and its place in llms.txt), and `npm run check:llms -- --no-build` if it can run against your build.

## Report
Part B: a to d, what changed. Part A: the page's sections and where each fact came from (file and line), which commands you ran in the scratch product and their results, which client configurations you verified and how, what you removed from the other pages, the drift check you added. Screenshots in `docs/_review/g6-installation/` (the page at 1440 light and dark and at 390; the sidebar showing Getting started). Anything you left off the page and why; decisions for the owner.
