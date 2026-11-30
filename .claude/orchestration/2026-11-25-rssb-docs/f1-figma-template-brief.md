# F1: RSSB Figma documentation template (code → Code Layer → Extract / Record flow)

User (2026-11-29): put the whole DS in Figma for the designers, by building documentation in code, sending it as a Figma **Code Layer**, then using **Extract designs / Record flow** to disperse editable frames on the canvas (not Claude drawing in Figma). Edits in Figma come back via "Update code layer" or a `#ds-change` comment → applied in the repo → re-sent. References (user's copies, read-only, renders in `reference/figma-docs/`, gitignored):
- Untitled UI PRO v5 `YXoDs1jbWn1Tt2fg5nhms0` (Buttons page `1:1183`)
- AlignUI v1.0 `IBPdWAOoU26wTI8TXMLtm7` (Button page `368:6898`)

## What the references do (boss study)
**File structure.** Both: Cover → Getting started → Foundations (colour, type, icons, grid/spacing, radius, shadow) → Components (one Figma page per component, grouped) → product/application components → examples. Untitled separates Shared components / Application components / Shared assets / Examples; AlignUI separates Core elements / Base components / Product components / Sector products / Coming soon.

**One component page.**
- *Untitled:* a "Design system header" banner (breadcrumb "Shared components → Buttons", big title, one-line description, site link) above each block; then the **component set laid out as a matrix** (rows = hierarchy × state, columns = size × icon option); a separate "Notes and documentation" frame (1600 wide, long). Very plain, the matrix is the documentation.
- *AlignUI:* three frames per component, 980–1980 wide, each wrapped in a shared header/footer ("Design System" + logo + site):
  1. **[Overview]**: three-column hero (Description · component on a dark stage · Spotlight list of the sub-components), "Significant features" (3 icon cards), then one section per sub-component with its variants.
  2. **[Guidelines]**: "PROPERTIES" sections: a heading, a paragraph, a grey stage showing the **Figma properties panel** of the component and what each property does (e.g. underline toggle on/off with the result below).
  3. **[Examples]**: the component in real screens.
  Plus small **[Prototype]** frames (800×596) showing it working.

## RSSB template proposal (best of both, our own look)
One Figma page per component, frames 1440 wide, generated from `specs/<id>.spec.json` + `specs/<id>.md` + the live registry component:
1. **Header** (Untitled-style banner): breadcrumb (group → component), title, one-line intent, status (approved), link to the docs page and the code.
2. **Overview** (AlignUI-style hero): description · the component on an RSSB stage · "Parts" list (anatomy).
3. **Variants × sizes × states matrix** (Untitled-style, real component, every state from the spec, light and dark).
4. **Properties**: each prop with its allowed values and what it changes (AlignUI "properties" idea, but from the spec's props, not a screenshot of the Figma panel).
5. **Spacing and tokens**: redlines and the token each part uses (from the colours table + size tokens).
6. **Do's and Don'ts**: Don'ts first, from the md (the user's priority), each with a small live example.
7. **In RSSB screens**: 2–3 examples inside AppShell (from the docs' RSSB examples).
8. Footer: RSSB logo, version, date generated.
Patterns get the same frame with Layout + Don'ts + anatomy + prompts.

File structure: Cover → How to use this file → Foundations (tokens as **Figma Variables**, light/dark) → Components (grouped as the docs sidebar) → Layout → Patterns → Changelog.

## Pilot (Button only), then review with the user
1. Build `/figma/button` in the docs app (or a small separate app) at 1440 with the 8 frames above, from the spec data, with simple navigation between frames so Record flow can capture them.
2. `whoami` → check `code_layers_enabled`; create a **new** Design file (user OK needed); `send_code_to_figma` as a Code Layer.
3. User / designer runs Extract designs → Record flow; check: editable layers? text editable? does it keep any link to Variables/components (unknown; Figma says code-to-canvas output is flat)?
4. Try the way back once: edit in the Code Layer → Update code layer → diff that code with the repo; and a `#ds-change` comment read via the Figma API.
5. Push tokens.json as Figma Variables (light/dark), so designers' new work uses tokens.
Then: all components and patterns in batches (one at a time), and the change loop + `rssb figma-diff`.

## Build spec for the worker (2026-11-29)
Destination file (user-provided): DS TEST `PmLgEyzQvQUOY0DgyaUaTV`. The boss sends it; the worker only builds.

Deliverable: a **self-contained static folder** `figma/button/` at the repo root (`index.html` + one CSS file + any assets; no build step, no external network, DM Sans may load from Google Fonts), produced by a script `docs/scripts/figma-export.mjs button` so later components reuse it.
- Author the page as a docs route `docs/app/figma/[id]/page.tsx` (hidden from the sidebar, nav, search, llms and sitemap checks; noindex) that renders the 8 frames from `specs/button.spec.json`, `specs/button.md` and the real `docs/registry/ui/button.tsx`. Only RSSB preset classes in the frames (lint:usage + `rssb check` clean); no docs chrome inside the frames.
- The export script opens the route in Playwright (headless is fine), inlines the computed CSS it needs, and writes the static folder. Icons render as inline SVG inside the export (fine: product-internal file, not served on the public site; do NOT commit `figma/` to the served docs folder; add `figma/` to `.gitignore` only if the icon licence needs it, and say so).
- Each frame is a top-level `<section data-frame="NN-name">` 1440px wide, stacked with 80px gaps on a neutral canvas; plus a small top nav (anchor links to each frame) so Record flow can step through them. Light theme; the matrix frame also shows a dark copy.
- Frames: 1 Header banner · 2 Overview (description · component on a stage · Parts list) · 3 Matrix (variant × size × state, icon options; every state from the spec) · 4 Properties (each prop, values, default, what it changes, a live example per value) · 5 Spacing & tokens (redlines: height, padding, gap, radius, icon size per size; token name per part and state) · 6 Don'ts then Do's (from button.md, each with a small live example; Don'ts first) · 7 In RSSB screens (2–3 from the docs' RSSB examples, inside AppShell at desktop width) · 8 Footer (RSSB logo, DS version from package.json, generated date).
- Our own look: RSSB tokens, DM Sans, Untitled/AlignUI structure only. No "draft/proposed/Figma/audit" wording.
- Check: screenshot each frame at full size into `docs/_review/f1-figma/`; run lint:usage on the new route, `rssb check`, `check:docs`, and `site.test.mjs` (route must not break nav tests). Use your own port + `NEXT_DIST_DIR`, stop the server and clean up after. Do not run the full verify.
- Report: files, commands + results, screenshot paths, anything in the spec you could not show.
