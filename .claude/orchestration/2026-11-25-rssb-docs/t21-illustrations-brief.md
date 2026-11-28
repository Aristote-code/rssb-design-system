# T21 — animated empty-state illustrations (mini-UI style)

User (2026-11-28): loved two posts by @_heyrico ("empty state illustrations concept", "empty states illustrations"): "they have personality… especially that they have an animation… build them, focused on our scenarios… an approach of how we'll be doing more of this… make as many as possible."

## The style (from the two videos; frames in `/private/tmp/claude-501/-Users-ariga-Documents/f01d9abe-dd31-428c-aca9-10fe89447ba1/scratchpad/xvid/a-sheet.png`, `b-sheet.png`)
- Each illustration is a **miniature of a product screen**, not drawn art: a small light card (rounded, 1px light edge, soft shadow) with a window bar (3 dots) and skeleton content (soft grey bars, rows, tiles), sometimes a second card lifted forward overlapping the first.
- **One accent element** per illustration in the accent colour (theirs orange; ours **indigo**), usually a **dashed empty slot** ("this is where your thing goes"), sometimes a status dot/check (success green, error red) or a highlighted bar in a chart.
- **Motion:** when the empty state's main button is **hovered or focused**, the accent comes alive: the dashed slot fills (dashes → solid tint), its 16px icon pops in, the lifted card nudges up a few px; on leave it reverses. Subtle idle loop allowed only if very calm (e.g. caret blink in a search bar). Durations ~200–400ms, eased; **off under `prefers-reduced-motion`** (static final state shown instead).
- Everything else is quiet grey; no gradients, no characters, no emoji.

## Do
1. **Recipe first** — write `docs/registry/illustrations/README.md` (internal) and implement shared parts: canvas (e.g. 160×120 viewBox, rendered 160 wide at md / hidden below sm as EmptyState decides), card, window bar, skeleton bar/row/tile/avatar dot, dashed slot, accent icon holder, chart bars, list rows, calendar grid, search bar with caret, status dot. All colours from RSSB tokens via CSS variables/classes (`bg-surface`, `bg-muted`, `border-default`, `shadow-*`, `text-icon-brand`, `bg-primary-subtle`, `border-primary`, success/error tokens) so light/dark both work. Icons only via the RSSB `<Icon>` (16, bulk or linear) — no hand-drawn icon paths. SVG or HTML/CSS composition — your call; must be crisp at 1×/2×.
2. **Animation hook**: illustrations animate from a CSS state on the EmptyState root (e.g. `group-hover`/`group-focus-within` on the EmptyState actions, or a `data-active` the component sets while its primary action is hovered/focused). Wire it into `docs/registry/ui/empty-state.tsx` `media` slot without breaking its API (the media slot exists; illustration currently RSSB-GAP). Decorative (`aria-hidden`).
3. **Build TWO first** — `no-claims` and `no-results` — screenshot them (light/dark, rest + hover state, and a short frame strip of the animation), then **stop and report** so the boss can show the user. Do not build the rest until told to continue.
4. After approval, build **as many as possible** for RSSB scenarios (target 14+): no claims, no contributions declared, no dependants, no documents uploaded, no statements, no payments due (success), no search results, no notifications, no employees on the payroll, no appointments (calendar), could not load (error), awaiting review (pending), no bank account added, no messages/notes, no vouchers, offline/connection lost. Each: component `docs/registry/illustrations/<name>.tsx`, exported in an index, documented.
5. **Docs**: a new page **Foundations → Illustration** already exists (`/foundations/illustration`) — fill it: the recipe (do/don't), a gallery of every illustration (each centred via ExampleWidth, live, hover to see the motion), and how to use one in EmptyState. Add each to EmptyState examples where it fits (replace RSSB-GAP marker). Update `specs/empty-state.md` and DESIGN.md (illustration section, edit in place, rules ≤250 lines).
6. Tests: a light test that every illustration renders in light/dark without console errors, is aria-hidden, and has no motion under reduced motion; `lint:usage` clean (illustrations are registry, so preset classes only).

## Rules
- ONLY builder running (user's Mac freezes otherwise): one dev server (port 3382, `NEXT_DIST_DIR=.next-illus`), tests `--jobs 1`, minimal browser runs; clean up server/tsconfig line/dist dir.
- Our own original drawings in this style — never copy the source's specific drawings; never add the source videos to the repo.
- No new tokens unless unavoidable (report them).

## Report (after the first two, and again at the end)
Recipe, files, screenshots/frames, how the animation is triggered, reduced-motion behaviour, test results, open questions.
