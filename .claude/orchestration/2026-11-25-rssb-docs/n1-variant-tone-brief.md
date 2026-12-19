# N1: naming pass, part 1: variant, tone, kind; PromoCard; spec names

Repo: `/Users/ariga/Documents/rb-design-system` (docs app in `docs/`). Read `AGENTS.md`, `RELEASING.md` (Deprecation), and the audit findings M3, m8 and m10 in `docs/_review/g1-fresh-audit/AUDIT.md` (evidence: `docs/_review/g1-fresh-audit/evidence/prop-naming-sweep.txt`).

This is the first of four naming briefs (N2 translated words, N3 events and booleans, N4 the field contract come later). Do only what is below.

## The rule (decided; write it down, do not change it)

Four axes, each with one meaning:

| Prop | Means | Example values |
|---|---|---|
| `variant` | How it looks: the visual style | `primary`, `outline`, `ghost`, `soft`, `solid`, `card`, `tile` |
| `tone` | What it means: the status colour | `neutral`, `primary`, `info`, `success`, `warning`, `error` (a component takes the subset it needs) |
| `kind` | What it is: the kind of content | Avatar `person/organisation`, ErrorPage `not-found/...`, IdNumberInput `national-id/...` |
| `status` | Where a record is in its process (domain state) | DocumentItem `to-upload/...`, UserChip, MemberSummary |

Danger: an **action** that deletes or cannot be undone is `destructive` (Button `variant`, DropdownMenuItem `variant`); a **message or state** about a problem is `tone="error"`. Both stay; the rule says why (it matches Untitled UI: destructive buttons, error badges).

## Renames

| Component | Now | Becomes |
|---|---|---|
| Badge | `variant` = neutral/primary/success/warning/error | `tone` (same values) |
| Badge | `appearance` = soft/solid | `variant` = soft/solid |
| Alert | `variant` = info/success/warning/error | `tone` |
| Toast | `variant` = info/success/warning/error | `tone` (the toast() helper's option too) |
| StatCard | `tone` = positive/negative/neutral | `tone` = success/error/neutral |
| Spinner | `tone` = brand/current | `variant` = primary/current |
| ProgressBar | `status` = active/success/error | `tone` = primary/success/error |
| EmptyState | `variant` = empty/no-results/error | `kind` (same values) |
| PromoCard | `size` = compact/banner | `variant` (same values) |

FeaturedIcon already follows the rule; leave it. Check the sweep for anything else on these four axes that breaks the rule and list it in your report (do not rename it without a line in the report saying why).

Badge has two props swapping meaning: while the old names are accepted, `variant` with a tone value (neutral/primary/success/warning/error) means the old tone, and `appearance` means the new `variant`. The value sets do not overlap, so this is unambiguous.

## Deprecation (RELEASING.md, one release of grace)

For every rename:
1. The component accepts the old name and maps it to the new one (new wins if both are given). Mark the old prop `/** @deprecated Use tone. Removed in the next minor version. */` in the props type. No console warnings (the tests count console output).
2. Add the old name to the component's spec-meta `propAliases` / `valueAliases`, so `lint:usage` and `rssb check` point to the new name. If `rssb fix` has a rename mechanism, add these renames to it as safe fixes; if it does not, say so in the report and do not build one.
3. CHANGELOG.md `[Unreleased]`: a `### Deprecated` section, one line per rename with its replacement; and under `### Changed` one line saying the naming rule is in `DESIGN.md`.

## Also

- **m8, sizes:** PromoCard as above. Where a size default is not `md` (Badge `sm`, AvatarGroup `sm`, Modal `sm`, OtpInput `lg`), say why in the spec-meta size guidance, in one plain sentence each. Do not change any default.
- **m10, spec names:** `spec.name` is the root export: Drawer (not DrawerContent), Modal (not ModalContent), DropdownMenu (not DropdownMenuItem), RadioGroup for radio. Fix it at the source (spec-meta or build-specs), then `npm run specs`.
- **DESIGN.md:** add a short "Naming" section (the table above, the danger rule, and one line each on sizes `sm/md/lg` with default `md` unless the spec says why). Plain, short, no audit wording. `npm run check:docs` must pass.
- Update every use of the old names: `docs/registry/**` (components use each other: e.g. Badge inside Table, Toast inside others), `docs/app/**` examples and pages (including `docs/app/figma/**`, mechanical renames only there), `specs/*.md` (good examples use new names; you may add one bad example per renamed component showing the old name, naming the lint rule it trips), spec-meta, tests in `docs/scripts/tests/`, checker rules and tests, `docs/functions/helper-knowledge.json` (regenerate with `npm run helper:knowledge`). After the pass, a search for the old names should find them only in alias maps, `@deprecated` props, the changelog, and bad examples.

## Rules
- Keep CPU low (the owner complained): one browser test at a time, `--jobs 1`, no build while a dev server runs, stop the server whenever you are editing for a while.
- One server: `NEXT_DIST_DIR=.next-n1 npx next dev -p 3330`. Never start, stop or test against port 3310 (the owner's preview). Never run `npm run verify` as a whole.
- Run a component's test directly: `node scripts/tests/<id>.test.mjs http://localhost:3330` (much faster than `test:components --only`). Run the tests of every component you touched, plus `screens`, `app-shell`, `table` and `site`.
- Save `docs/tsconfig.json` before starting the dev server and copy it back at the end; never `git checkout` it. Its shasum now is `ba8a59157385f75e3fdf6d26d9a0c49a769ddc30`.
- About 12 GiB free on disk. Delete your own `.next-n1` when you finish. Do not delete `.next`, `.next-build` or anything you did not create.
- No commits, no tags, no push. No draft, proposed, audit or Figma wording on rendered pages.

## Report
Your file tool will refuse a report file: return the report as your final message; I will save it to `docs/_review/n1-variant-tone/REPORT.md`. Include: the rename table as built; anything else found on the four axes and what you did; every command run with its result line; files changed (grouped); checks not run and why.

## Done means
- The renames work, old names still work and are flagged by `lint:usage` with the new name as the hint.
- `npm run specs -- --check`, `check:docs`, `test:lint-usage`, `test:checker`, `check:contrast`, `validate:tokens`, `helper:knowledge -- --check`, `npx tsc --noEmit -p .` pass; the component tests above pass on 3330; `npm run build` passes (server stopped first).
- CHANGELOG, DESIGN.md Naming section, spec names fixed.
