# Wave D: common brief for every batch (the user is asleep, so work autonomously)

You build ONE batch from `wave-d-queue.md` (the row named in your prompt). The user wants every component RSSB needs, at production quality, measured from the local references. It runs overnight with no one to ask: decide and record your decisions in the report.

## Read first
- `AGENTS.md` ("Adding a component": every file in its Done list), `DESIGN.md`
- the spec md of every component you extend or reuse
- `component-worker-brief-c2c3.md` → "Canonical first" and "Speed" (same folder as this file)

## Standing decisions to follow (from the user)
- **Look:** AlignUI/Untitled anatomy, measured from `reference/alignui/…` and `reference/untitledui/…` only; never open the live sites. RSSB Figma is taste only; best standard UX wins.
- **Edges:** controls rest on `border-soft` with `shadow-control` on fields; hover, focus, error and checked carry the strong signal. Corner smoothing comes from the preset.
- **Icons:** linear in controls, bulk for decoration, bold for selected/active states and solid shells. Field chevrons are 16. Icon-shell headers (Modal/Drawer family) where a surface has a header icon.
- **Empty states:** centred, with an illustration from `docs/registry/illustrations` whenever one fits.
- **Docs pages:** many live RSSB examples (member, employer, claims officer, health facility screens; Kinyarwanda/French where text length matters), every example centred via ExampleWidth, little prose, no FAQ, no draft/proposed/Figma/audit wording.
- **Reuse:** extend an existing component when the thing is a variant (prop or sub-part), and only create a new component when it is a distinct thing. Never fork a component's styling.
- **Writing:** plain English, sentence case.

## Done per component
- registry source on preset classes, with the `colours` table if it has colour states
- page with examples
- spec-meta with status `"approved"`, `specs/<id>.md` (≥4 good, ≥2 bad), regenerated spec
- fixtures, `<id>.test.mjs` (keyboard, pointer, sizes, states, light/dark, 390)
- `lint:usage` clean on your files

## Checks before you finish
1. `npm run specs -- --check`, `npm run check:docs`, `npm run test:lint-usage`, `npm run check:contrast`
2. `npm run lint:usage -- <your globs>`
3. the tests of every component you created or touched: `--only a,b --jobs 1`
4. `node scripts/tests/preview-centre.test.mjs <your base>` with `PREVIEW_PAGES=<your pages>`
5. `node scripts/tests/site.test.mjs <your base>` (wording)

## Machine rules
- **You are the ONLY builder** (the Mac freezes otherwise). One dev server on the port in your row, `NEXT_DIST_DIR=.next-<batch>`, tests `--jobs 1`, minimal browser runs.
- **At the end:** stop your server, `git checkout HEAD -- docs/tsconfig.json`, remove your dist dir. Leave the port 3310 server alone.
- **New tokens** go in `tokens/tokens.json` with usage notes ("Semantic:" lists exact), plus a `tokens/PROPOSALS.md` row, and are listed in the report. Avoid them where an existing token works.
- **Never commit or push;** the boss does that at the end.

## Report
- components built or extended, API, files
- screenshots in `docs/_review/<batch>/` (1440 light/dark, 390, key states)
- check results with the exact commands
- design system gaps
- open questions for the user's morning review
