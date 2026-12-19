# N2: naming pass, part 2: translated words go through `text`

Repo: `/Users/ariga/Documents/rb-design-system` (docs app in `docs/`). Read `AGENTS.md`, `RELEASING.md` (Deprecation), the `## Naming` section of `DESIGN.md`, and audit finding M4 in `docs/_review/g1-fresh-audit/AUDIT.md` (evidence: `docs/_review/g1-fresh-audit/evidence/prop-naming-sweep.txt`). Part 1 is done: read `docs/_review/n1-variant-tone/REPORT.md` for how its renames and deprecations were built, and do the same here.

Do only what is below. Events, booleans and the field contract are later parts.

## The rule (decided)

- A component's **own fixed words** (its chrome: Close, Remove, Dismiss, Back, Menu, Clear, Search, Show more, Collapse, Expand, "opens in a new tab", the words read to screen readers) go in one prop, `text: Partial<XText>`. `XText` is an exported type with a JSDoc line per key; `defaultXText` is the exported English default (follow `docs/registry/ui/alert.tsx`). Keys are camelCase nouns or short phrases (`close`, `remove`, `back`, `menu`, `moreLevels`), never `...Label`.
- Words the **product writes for each use** stay their own props: a field's `label`, a Button's children, a page's `title`, a search's description of what it finds, a chart's category and value names. If a `...Label` prop is content of this kind, leave it and say so in the report.
- One way only: no component takes both `text` and `labels`, and no component keeps a single-word prop for its fixed words.

## What changes

From the sweep (check each against the rule; the list is where to look, not a verdict):

- Single-word props: `closeLabel` (Modal, Drawer, MasterDetail, SideNavigation), `removeLabel` (Tag), `dismissLabel` (PromoCard), `backLabel` (PageHeader), `menuLabel` (TopBar), `clearLabel` and `submitLabel` (SearchField), `collapseLabel` and `expandLabel` (SideNavigation), `newTabLabel` (Link), `moreLabel` and `moreLabelOne` and the nav `label` (Breadcrumbs), `navigationLabel` (AppShell), TopBar parts (`TopBarNotifications` `label` and `countLabel`, `TopBarLanguage` `label`, `SideNavigationTrigger` `label`), and any other `...Label` prop you find on fixed words.
- `labels`: Announcement `labels` becomes `text`; Rating's star words move into its `text` (for example `text.stars`); EmailPreview `labels` becomes `text`.
- `categoryLabel`, `totalLabel` (Chart) and `valueLabel` (Slider, ListRowCard): decide by the rule and report.

Each change keeps the old prop working for one release, exactly as in part 1: the old prop maps into `text` (the `text` key wins if both are set), `/** @deprecated Use text.close. Removed in the next minor version. */` on the old prop, the old name in spec-meta `propAliases` with the new key as the hint (`use text={{ close: "..." }}`), no console warnings. CHANGELOG.md `[Unreleased]` `### Deprecated`: one line per old prop with its replacement.

## A Localisation page

There is no page that says how translation works. Add `docs/app/localisation/page.tsx` in Getting started (after Installation; use the same page component and style as `docs/app/installation/page.tsx`, and add it to the nav the way the Status and Changelog pages were added). Short, plain, production wording:
- Three languages: Kinyarwanda, English, French; each person picks one (TopBar language menu); set `lang` on `<html>`.
- Every component's own words are in its `text` prop, English by default; pass the translated words from the product's translation files. One code example: a Modal and a Pagination with Kinyarwanda `text` from a `t()` function (use real Kinyarwanda strings already present in the repo's "In Kinyarwanda" examples; do not invent translations; grep `docs/app/**/_examples/*kinyarwanda*` and `*translated*`).
- What the product writes itself (labels, titles, messages) is translated by the product.
- Numbers, money and dates: format with `Intl` for the chosen language (one short example with RWF), if the repo already has a helper say which.
- Link it from the Installation page and from `DESIGN.md` Naming (one line: "Fixed words go in `text`; see Localisation").
It must appear in the sidebar, the markdown twin and `llms.txt` (`check:llms` must pass).

## Update every use

`docs/registry/**` (components pass words to each other), `docs/app/**` examples, fixtures and pages (including `docs/app/figma/**`, mechanical changes only there), `specs/*.md` (good examples use `text`; one bad example per changed component showing the old prop, naming the lint rule it trips), spec-meta, tests, checker rules and tests, helper knowledge (`npm run helper:knowledge`). The API tables on the pages come from the specs: check that `text` shows its keys.

## Rules
- Keep CPU low (the owner complained): one browser test at a time, no build while a dev server runs, stop the server while you edit for long stretches.
- One server: `NEXT_DIST_DIR=.next-n2 npx next dev -p 3330`. Never start, stop or test against port 3310. Never run `npm run verify` as a whole.
- Run component tests directly: `node scripts/tests/<id>.test.mjs http://localhost:3330`. Run the test of every component you changed, plus `screens`, `app-shell`, `site` and `release`.
- Save `docs/tsconfig.json` before starting the dev server or a build and copy it back after each (both rewrite it); never `git checkout` it. Its shasum now is `ba8a59157385f75e3fdf6d26d9a0c49a769ddc30`.
- Build with `NEXT_DIST_DIR=.next-n2 npm run build` (server stopped). Delete `.next-n2` when you finish. Do not delete `.next`, `.next-build` or anything you did not create. About 12 GiB free.
- No commits, no tags, no push. No draft, proposed, audit or Figma wording on rendered pages. `DESIGN.md` budget is 265 lines: stay inside it.

## Report
Return it as your final message (you cannot write report files); I will save it to `docs/_review/n2-text/REPORT.md`. Include: a table of every prop changed (component, old, new `text` key); every `...Label` prop left as content and why; commands run with their result lines; files changed (grouped); screenshots of the Localisation page (light, 390 wide) saved under `docs/_review/n2-text/`; checks not run and why.

## Done means
- Old props still work and `lint:usage` flags them with the `text` key as the hint (show a probe).
- `specs -- --check`, `check:docs`, `check:llms -- --no-build` (after the build), `test:lint-usage`, `test:checker`, `check:contrast`, `helper:knowledge -- --check`, `npx tsc --noEmit -p .` pass; the tests above pass on 3330; the build passes.
- `/localisation` is live in the sidebar, twin and llms.txt.
