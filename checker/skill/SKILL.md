---
name: rssb
description: Build and fix RSSB product screens with the RSSB design system as the rulebook. Two modes. Prototype - resolve a request to its layout and pattern (rssb layout / rssb_find_layout), build only from the pattern's components, check after every screen. Check and fix - look at an existing RSSB screen (code, a running app or a screenshot), run the checker, apply the safe mechanical fixes (rssb fix), rebuild the structure (components, layout, pattern), check again and report before and after with the score. Use whenever someone builds, reviews, cleans up, migrates or prototypes a screen for an RSSB product (claims, pensions, Ejo Heza, CBHI, employer portal, member app, back office, IMISANZU), or asks whether a screen follows the RSSB design system.
---

# RSSB design system: prototype, check and fix

The RSSB design system is the rulebook. This skill does not judge taste: every finding names a rule id from the design system's own files, and every fix uses a component, a token or a pattern that already exists. When the system has nothing that fits, leave an `RSSB-GAP` marker and say so; never invent a token, a prop, a variant, a component or a layout.

## Tools

The checker is one engine with two ways in. Use the MCP tools when they are connected, the CLI otherwise (from the design-system repo: `node checker/bin/rssb.mjs`, or `npx rssb` once the product has the checker installed).

| Need | MCP tool | CLI |
|---|---|---|
| The layout, pattern and components for a request | `rssb_find_layout` | `rssb layout "<request>"` |
| A component's spec, rules, examples and source | `rssb_get_component` | read `specs/<id>.md`, `specs/<id>.spec.json`; `rssb add <id>` copies the source |
| A pattern's page and its Don'ts | `rssb_get_pattern` | read `specs/<pattern>.md` |
| Tokens and their usage notes | `rssb_get_tokens` | read `tokens/tokens.json` |
| Check code | `rssb_check_code` | `rssb check <path>` |
| Check a running screen | `rssb_check_url` | `rssb check <url>` (or `rssb check <file.tsx> --render`) |
| Apply the safe mechanical fixes | `rssb_fix` | `rssb fix <path>` |
| Before and after report with screenshots and a score | | `rssb report <path> --out <dir>` |

Rule ids: without a slash, the lint rules of `lint:usage`; `global/…` apply to every screen (`specs/patterns-overview.md`); `pattern/…` belong to one pattern (`specs/<pattern>.md`); `render/…` are measured in the browser against the tokens; `axe/…` are axe-core's. A finding is `{ rule, severity, where, found, expected, fix }`; `fix` starts with `rssb fix:` when the fix command applies it.

## Mode 1: Prototype (new screens)

1. **Resolve the request.** Call `rssb_find_layout` with what the screen is for. Read the answer: the intent, the layout (L1 to L12), the pattern and its components. If it returns a rewrite, follow it. If it says RSSB-GAP, build the closest intent and mark the gap.
2. **Read before writing.** The pattern's Don'ts first (they come with the answer), then `rssb_get_component` for each component it lists. Copy the closest good example and change only the content.
3. **Build inside the AppShell,** one pattern per screen, only from the listed components, each with only the props and values its spec allows. Layout classes (`flex`, `gap-16`, `w-full`) in `className`; never colour, height, padding, radius or type on a component. Everything else uses semantic token classes (`bg-surface`, `text-secondary`, `p-24`). Icons are `<Icon name="…" />`.
4. **Check after every screen:** `rssb_check_code` on the file; when the screen runs, `rssb_check_url` too. Fix every error, then the warnings. Run `rssb_fix` for the mechanical ones.
5. **Read the review items** the checker cannot see (the `review` rules of the pattern and the global ones) and confirm each against the screen.
6. **Report** the screens, the commands run and their results, and one line per RSSB-GAP: `component|token|variant|prop|layout · name · file:line · what you used instead · why nothing fits`.

## Mode 2: Check and fix (existing screens)

Existing RSSB designs are mostly live apps and code. Fixes are applied directly; the report shows before and after.

1. **Look.** Screenshot the screen (the app running, or `rssb check <file> --render`, which renders a .tsx screen to HTML). Note what it is for, and resolve it with `rssb_find_layout` so the pattern is known; pass that pattern to the checks (`--pattern <id>`, or a `// rssb-pattern: <id>` comment in the file).
2. **Check.** `rssb check <path>` for the code and `rssb check <url>` for the running screen, or `rssb report <path> --out <dir>` for both with screenshots. Keep the before score.
3. **Apply the safe mechanical fixes:** `rssb fix <path>`. It changes only what is mechanical, and never rebuilds the screen: that is your job in step 4. A screen in stock Tailwind units (`p-4` is 16px, `text-sm`, `bg-white`) is translated whole to the RSSB classes of the same value (`p-16`, `text-caption-regular`, `bg-surface`); it prints the scale it found and the colour roles it had to choose (check those). Also: a colour literal to its token class, Tailwind radius to the RSSB radius, a raw table to the Table parts, a raw button to Button, another icon library to Icon, uppercase status words in sentence case, restyling classes removed from RSSB components, truncate and uppercase removed, the focus ring kept, z-index numbers to layer tokens, asterisks removed from labels. It renders before and after and rolls a file back if anything got smaller (title, text, controls, card padding, width); a rolled-back file is fixed by hand.
4. **Fix the rest by hand, in this order**, re-running the check after each layer:
   1. tokens and colour (literals with several candidates: pick the role from `DESIGN.md`'s colour tables)
   2. spacing and size parity (`size` props; one height per row; md or larger on touch)
   3. raw elements to components (hand-made sidebar to the AppShell's SideNavigation, inputs to Input/SearchField/Select, stat blocks to StatCard in a Grid, pills to Badge)
   4. icons (names from `specs/icon.spec.json`; linear in controls, bold only for the selected state)
   5. type (one `text-<style>` class; the PageHeader title is the one h1)
   6. writing (sentence case, the verb with its object, no asterisks, no truncation)
   7. accessibility (status as a word with its icon, focus ring, contrast, landmarks, skip link)
   8. the pattern's own Don'ts (pagination, empty states, one primary, the decision outside the drawer …)
5. **Check again** and render again. Compare the screenshots side by side; nothing the screen did before may be lost.
6. **Report:** the score before, after rssb fix and after your rebuild (`rssb report <path> --rebuilt <dir>`, the rebuilt files in that folder under the same names), the fixes applied, the findings left with the reason each is left, the review items checked, and the RSSB-GAP lines.

## Rules of thumb

- A finding is fixed by using the system, never by working around the check. There is no ignore comment.
- Keep the product's content and order of sections; change how it is built, not what it says (except the writing rules).
- Do not restyle a component to look like the old screen. If the old screen needs something the system lacks, mark the gap.
- Before saying done, run the check once more and quote its last line.

## For editors without skills

The same steps are a block in the product's `AGENTS.md`, written by `rssb init` (the text is `checker/skill/AGENTS-block.md`).

The check-then-fix-by-layer approach was inspired by the unslop skill by Damir Sokolovsky (CC BY 4.0); here the RSSB design system, not taste, decides every fix.
