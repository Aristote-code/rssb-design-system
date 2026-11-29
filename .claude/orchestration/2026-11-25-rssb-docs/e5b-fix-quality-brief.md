# E5b: `rssb fix` must never make a screen worse, and the docs must pass their own checker

Boss review of E5 (2026-11-29): the checker, rules, layout resolver and MCP work. But compare
`docs/_review/e5/imisanzu/shots/claims-queue-before-1440-light.png` with `claims-queue-after-1440-light.png`:
the "after" looks WORSE: padding collapsed, StatCards lost their shape, the page title shrank, the search icon
fell out of the field, UPPERCASE statuses remain. Cause: pre-DS screens use stock Tailwind units (`p-4` = 16px)
while the RSSB preset reads `p-4` as 4px, so converting without translating units shrinks everything.
The target look is `reference-claims-queue-before-1440-light.png` (score 100).

## Do
1. **Detect the source scale.** A file is "stock Tailwind" when it uses classes that only exist in stock Tailwind
   (e.g. `text-sm`, `font-semibold`, `bg-white`, `gray-*`, `rounded-lg` with stock meaning, `p-6`, `gap-3`), or the
   product's tailwind config has no RSSB preset (`rssb init` not run). Report which scale was detected.
2. **Translate, don't snap.** For stock-Tailwind files map every utility to the RSSB class with the SAME visual value
   (spacing ×4 px to the nearest RSSB spacing step, e.g. `p-4`→`p-16`, `gap-3`→`gap-12`, `p-6`→`p-24`; type scale
   `text-sm`/`text-base`/`text-xl`/`text-2xl` + weights → the matching RSSB type class by size/weight; radius;
   shadows → `shadow-subtle`/`shadow-float` or none; stock colours → nearest semantic token by role, reported when
   ambiguous). Translate the whole file in one pass so nothing is half-converted.
3. **Content fixes that are safe:** uppercase status words in literals passed to a status pill → sentence case;
   dates like 12/11/2026 → leave (report).
4. **Visual guard.** After `rssb fix`, render before and after (the render engine already can) and compare key
   boxes (page title font size, card padding, control heights, total content width). If any key measure gets
   smaller than the RSSB rule allows or than before by more than a step, roll that file's fix back and report why.
   `rssb fix --check-visual` on by default when Playwright is available.
5. **Honest proof report.** Three columns per IMISANZU fixture: before / after `rssb fix` (mechanical) / after the
   skill's rebuild (agent mode; for claims-queue that is the reference file). Say plainly in the report and on the
   rule-enforcement page that `rssb fix` makes the safe mechanical changes and the skill's check-and-fix mode does
   the structural rebuild (components, layout, pattern). Re-run the proof: the mechanical "after" must look no worse
   than "before" in every screenshot (look at them yourself at full size) and score higher.
6. **Docs pass their own checker.** Fix the 43 findings in `checker/test/docs-baseline.json` in the docs examples
   (ScrollArea `border-default`, `Pagination className="pt-16"`, raw tables, several primaries in one example,
   skip-link `outline-none`, the Modal used for document review in `document-viewer/_examples/in-modal` → Drawer per
   the E2 rule, etc.) and the two conflicting good examples (`button.md` empty-state CTA → use EmptyState;
   `scroll-area.md` `bg-subtle` on ScrollArea → move the colour to a wrapper or drop it). Where a finding is a false
   positive, fix the rule instead and say so. Goal: baseline empty, and the test fails if a new finding appears.

## Rules
Only builder (Mac freezes otherwise): at most one dev server (port 3406, `NEXT_DIST_DIR=.next-e5b`) when needed,
tests one at a time, clean up at the end, leave 3310 alone, never commit, don't install the skill. If `/usr/bin/git`
fails with the Xcode licence prompt use `/Library/Developer/CommandLineTools/usr/bin/git`. Run `npm run test:checker`,
the tests of every component whose examples you changed (`--only … --jobs 1` with
`AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`), `check:docs`, `test:lint-usage`,
`specs -- --check`. Report: the before/after/rebuild screenshots per fixture with scores, what the visual guard caught,
docs findings fixed vs rules corrected, exact commands and results.
