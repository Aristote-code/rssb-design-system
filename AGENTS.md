# Working with the RSSB design system (for agents)

Read this, then `DESIGN.md`, before writing any RSSB UI. Then read the `specs/<component>.md` for every component you use.

## Where things are

| Path | What it is | Edit it? |
|---|---|---|
| `DESIGN.md` | The rules: colour, type, spacing, size parity, radius, elevation, focus, writing. **Read first.** | Only in a rules change, with its check |
| `specs/<component>.md` | How to choose and use a component, with good and bad examples | Same |
| `specs/<component>.spec.json` | Machine spec: props, allowed values, defaults, sizes, states, tokens per variant and state, a11y rules. Generated | Never by hand: `npm run specs` |
| `docs/registry/ui/<component>.tsx` | Approved component source. Copy it; do not change it | No |
| `docs/registry/ui/icon-data.ts` | The icon drawings the Icon component reads. Generated from `docs/scripts/icon-list.json`; licensed for use inside the product only (`ICONS-LICENSE.md`) | Never by hand: `npm run icons` |
| `tokens/tokens.json` | Every token with a `usage` note saying where it goes. The single source | Not without the design owner |
| `tokens/PROPOSALS.md` | Values not yet in Figma (all dark values among them) | No |
| `docs/app/tokens.css` | The tokens as CSS variables `--rssb-<token>`. Generated | Never by hand: `npm run tokens` |
| `docs/registry/tailwind/rssb-preset.cjs` | The RSSB Tailwind preset: one class per semantic token (`bg-surface`, `p-16`, `rounded-lg`, `text-content-regular`). Generated with `rssb-preset.d.cts` and `rssb-classes.json` (every class and the token it reads) | Never by hand: `npm run tokens` |
| `checker/` | The RSSB checker: the `rssb` CLI, its MCP server (`rssb mcp`) and the `rssb` skill (`checker/skill/SKILL.md`). It reads every rule from the files above | When a rule it checks changes, with its test |
| `docs/scripts/spec-meta/<component>.json` | Hand-written intent, a11y, group and page of a component; the docs nav, `DESIGN.md` Components table, spec build and tests discover components from these files | In a rules change |

The docs site's own chrome (`docs/components/docs`, `docs/components/shell`, `--color-*`, `--space-*`, classes like `text-text-muted`, `text-sm` or `rounded-docs-sm`) is not part of the system. Never copy from it; `npm run lint:usage` flags it.

## Set up a product

1. Copy `docs/app/tokens.css` into the product and load it once, before Tailwind (`@import "./tokens.css";` at the top of the global CSS).
2. Copy `docs/registry/tailwind/rssb-preset.cjs` (and `rssb-preset.d.cts` for a TypeScript config) next to the Tailwind config and use it as the only preset (Tailwind CSS 3.4):

   ```ts
   // tailwind.config.ts
   import rssb from "./rssb-preset.cjs";

   export default { presets: [rssb], content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"] };
   ```

   The preset replaces Tailwind's palette, spacing, radius, shadow and type scales, so only RSSB values have classes.
3. Load DM Sans (weights 400, 500, 700) and put its family name in `--font-dm-sans`, or edit nothing and accept the system fallback.
4. Copy `docs/lib/cn.ts` to `lib/cn.ts`, then copy components as below. When `tokens.json` changes, copy both generated files again.

## How to build with it

0. Find the intent first. Look the request up in the [Prompt to layout guide](specs/prompt-to-layout.md) (live: `/components/prompt-to-layout`; `node checker/bin/rssb.mjs layout "<request>"` answers from it) and use the one layout (L1 to L12) and the one pattern it names; read that pattern's `specs/<pattern>.md`, Don'ts first, and the global rules in [Patterns overview and rules](specs/patterns-overview.md). Build the screen only from the components the pattern lists. When no intent fits, take the closest one and leave an `RSSB-GAP` marker (below); never invent a layout. Then follow steps 1 to 5 for each component.
1. Find the component in the `DESIGN.md` Components table. Read its `specs/<id>.md`; check exact props and values in `specs/<id>.spec.json`.
2. Copy `docs/registry/ui/<id>.tsx` into the product at `components/ui/<id>.tsx` unchanged (Button also needs `docs/lib/cn.ts`, `@radix-ui/react-slot`, `tokens.css` and the Icon files; Icon is `icon.tsx` plus `icon-data.ts`). Import it as the spec's `import.statement` says: `import { Button } from "@/components/ui/button";`.
3. Use only props and values the spec lists. Layout (margin, `gap`, `w-full`) goes in `className`; never colour, height, padding, radius or font.
4. Everything else on the screen uses the preset class of a semantic token (`bg-surface`, `text-secondary`, `p-24`, `rounded-lg`, `text-content-regular`), chosen by the role tables in `DESIGN.md`; `var(--rssb-<token>)` only in CSS files. Spacing classes are in pixels (`p-16` is 16px). Every icon is `<Icon name="…" />` with a name from `specs/icon.spec.json`; never another icon library or a hand-drawn `<svg>`.
5. Start from the closest good example in the component's `.md` and change only the content.

## Before you finish

Run from `docs/`:

```sh
npm run lint:usage -- "path/to/your/**/*.tsx" "path/to/your/**/*.css"
node ../checker/bin/rssb.mjs check "path/to/your/**/*.tsx"
npm run verify
```

- `npm run lint:usage -- <files or globs>` checks your code: colour literals, raw px, unknown or docs-chrome CSS variables, primitive colour tokens and classes, arbitrary values where a preset class exists (`bg-[color:var(--rssb-bg-surface)]`: use `bg-surface`), docs-chrome classes, classes off the RSSB scale (`p-6`, `font-bold`), unknown props and values of every component with a spec, icon-only Buttons without `aria-label`, raw elements a component replaces (`<button>`), unknown icon names, icon sizes other than 16, 20 and 24 (or any size inside a Button), bulk (two-tone) icons inside a control (Button, form fields, menus), bold (solid) icons as a control's resting look (bold only marks a selected or active state), icon-only links and controls without a name, icons from anywhere but the RSSB Icon, raw `<svg>`. Each finding prints `file:line rule message (fix hint)`. Fix every finding; there is no ignore comment.
- `node ../checker/bin/rssb.mjs check <files>` runs the lint:usage rules and the global and pattern rules the checker reads from the source (`--render` also renders a .tsx screen and measures it in a browser; `rssb check <url>` measures a running screen). `rssb fix <files>` applies the safe mechanical fixes (a screen in stock Tailwind units is translated to the RSSB classes of the same value) and rolls a file back if it renders smaller. How each rule is checked: `/components/rule-enforcement`.
- `npm run verify` runs every check in order and stops at the first failure:
  1. `npm run tokens`: regenerate `tokens.css` and the Tailwind preset from `tokens.json`
  2. `npm run validate:tokens`: token file shape, names, values, usage notes, proposals listed
  3. `npm run check:tokens`: no colour literal outside `tokens.css` in the docs
  4. `npm run check:contrast`: every text, border and icon pair from the token notes, and every component's colour-state table, meets its contrast target in both themes
  5. `npm run icons -- --check`: `docs/registry/ui/icon-data.ts` matches `docs/scripts/icon-list.json` (and the Iconsax folder, when it is on this machine); no pack SVG in a served folder
  6. `npm run specs -- --check`: `specs/*.spec.json` and the `DESIGN.md` Components table match the components (one per `docs/scripts/spec-meta/*.json`)
  7. `npm run check:docs`: every token, CSS variable, prop, value, icon name, link and command named in `DESIGN.md`, `AGENTS.md` and `specs/*.md` exists
  8. `npm run test:lint-usage`: the linter's fixtures, every component page, and every example in `DESIGN.md` and `specs/*.md`
  9. `npm run test:checker`: the checker's own tests (rule loading, a failing and a passing case per rule, every good and bad example in `specs/*.md`, the fix command, CLI exit codes, the MCP handshake, the layout lookup, render checks) and the docs examples against its baseline (`checker/test/docs-baseline.json`)
  10. `npm run test:components`: every `docs/scripts/tests/*.test.mjs` (Button keyboard, clicks, heights and inert links; Icon sizes; the preset; console errors and markdown twins on every page). Uses the server on port 3310, or starts `next dev` there (on 3319 when 3310 is taken by a server that does not answer); `VERIFY_BASE=<url>` uses another server. Needs Playwright: a local install, `PLAYWRIGHT_PATH`, or `~/.claude/skills/extract-site/node_modules/playwright`. With `AXE_PATH` (axe-core's `axe.min.js`) it also runs axe. One component only: `npm run test:components -- --only button` (or `npm run test:button`). Files run 4 at a time after every page is loaded once (`--jobs 1` runs them one after another); `npm run test:components -- --changed` runs only the components whose files differ from git HEAD (everything when a shared file changed)
  11. `npm run build`: production build, into `.next-build` so a running dev server is not disturbed
  12. `npm run check:export`: builds the static export (what Netlify serves) into a temporary folder, serves it as Netlify does, and opens every page in light, dark and with saved preferences (theme, closed sidebar groups); fails on any console or page error, such as a hydration mismatch
  13. `npm run check:llms -- --no-build`: the llms.txt and markdown page export
- Report the exact commands you ran and their result. Do not say "done" with a failing check.

## Adding a component

A component touches only its own files, so several can be built at once. Start from the scaffold (from `docs/`):

```sh
npm run new:component -- search-field "Search field" forms
```

It writes, all as a draft:

| File | What to do with it |
|---|---|
| `docs/registry/ui/<id>.tsx` | Build the component here with preset classes only. Keep the `const colours = { variant: { bg, fg, border, bgHover, ... } }` table: `npm run check:contrast` checks every pair in it, `npm run specs` reads it |
| `docs/scripts/spec-meta/<id>.json` | Intent, variant and size guidance, states, a11y rules, related components, prop and value aliases |
| `specs/<id>.md` | Rules, at least 4 good and 2 bad examples (bad blocks name the lint rules they trigger) |
| `docs/app/components/<id>/page.tsx` | The page: `ComponentDocPage` draws the anatomy from the spec; write the examples, and the usage with its rules |
| `docs/app/components/<id>/fixtures/page.tsx` | Every variant x size x state, for the tests |
| `docs/scripts/tests/<id>.test.mjs` | Keyboard, pointer, sizes and states in a real browser |

`npm run specs` then writes `specs/<id>.spec.json` and the `DESIGN.md` Components table. The sidebar, search, llms.txt, the markdown twins, lint:usage prop rules, contrast, docs and test runs all find the component on their own: never edit a shared file to add one. Component tokens (`<id>-md-height` ...) and new semantic colours are the one exception: list them in your report for the design-system owner to add to `tokens/tokens.json`.

Done means: the registry source on the preset; the page; the meta file and generated spec; the `.md` with at least 4 good and 2 bad examples; tests; a Figma comparison image and a `DIFF.md` of every intentional difference in `docs/_review/<task>/`; status set to `"approved"` after review; and `npm run verify` passing. Remove a draft with `npm run remove:component -- <id>`.

## When the system does not have what you need

Never invent a token, a value, a variant, a prop or a component, and never style a raw element to look like a missing component. Instead:

1. Use the closest existing option that is correct, if one exists (an `outline` Button instead of a new "neutral" variant).
2. Leave a marker in the code where the gap is: `{/* RSSB-GAP: <what is missing> */}` (or `/* RSSB-GAP: ... */` in CSS).
3. In your final report, add a section **Design system gaps**, one line each:
   `component|token|variant|prop · name you needed · where (file:line) · what you used instead · why nothing existing fits`

Example: `component · Input · app/claims/new/page.tsx:42 · none, left a gap marker · the form needs a text field at md (40) beside the Submit claim Button`.

## Changing the rules

Rules are code. A change to `DESIGN.md`, `specs/*.md` or `docs/scripts/spec-meta/*.json` comes with the check or example that proves it, and `npm run verify` must pass. When an agent's output drifts from the intent, first add a good or bad example to the component's `.md` (examples move agents most), then tighten a rule, then add a linter rule if it can be detected.
