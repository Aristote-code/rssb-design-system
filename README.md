# RSSB design system

The design system for Rwanda Social Security Board products: tokens, a Tailwind CSS 3.4 preset, React components, icons, patterns and page layouts, with the rules written so people and AI agents build the same way.

Docs: <https://rssb-design-system.netlify.app>

## How you use it

It is not an npm package. You copy its files into your product, from this repository sitting beside it. The `rssb` tool does the copying and checks your screens against the rules. The full steps are on the [Installation](https://rssb-design-system.netlify.app/installation) page.

You need Node 22 or later, React 19 and Tailwind CSS 3.4.

From your product folder:

```sh
npm install --save-dev ../rb-design-system/checker
npx rssb init
npx rssb add button
```

- `rssb init` copies the tokens (`tokens.css`), the Tailwind preset and `lib/cn.ts`, and writes the RSSB block into your `AGENTS.md`.
- `rssb add <id>` copies a component and the files it imports into `components/ui`, and prints the npm packages it needs.
- `rssb check <files>` checks your code against the rules.

Run `npx rssb` only inside a product: an unrelated public npm package is also called `rssb`.

## What is in this repository

| Path | What it is |
|---|---|
| `DESIGN.md` | The rules: colour, type, spacing, sizes, radius, elevation, focus, writing |
| `AGENTS.md` | How an agent (or a person) builds with the system. Read it before writing RSSB UI |
| `specs/` | One guide and one machine spec per component and pattern |
| `tokens/tokens.json` | Every token. The single source |
| `docs/registry/` | The component sources you copy, the Tailwind preset and the email parts |
| `checker/` | The `rssb` tool: CLI, MCP server and skill |
| `docs/` | The docs site (Next.js) |
| `CHANGELOG.md` | What changed in each version (live: /changelog) |
| `RELEASING.md` | How a version is cut and tagged |
| `handover/HISTORY.md` | How the system was built: the owner's requests and the decisions, in order |

## Work on the design system

From `docs/`:

```sh
npm install
npm run dev
npm run verify
```

`npm run verify` runs every check: tokens, contrast, icons, specs, docs links, lint rules, the checker's tests, component tests, the build and the static export. A change is ready when it passes. `AGENTS.md` lists what each step does and how to add a component.

## Licences

The code is internal to RSSB. Icons are licensed for use inside RSSB products only (`ICONS-LICENSE.md`). Country flags come from circle-flags, MIT (`FLAGS-LICENSE.md`).
