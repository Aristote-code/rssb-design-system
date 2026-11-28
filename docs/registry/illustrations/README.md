# RSSB illustrations: the recipe (internal)

How every empty-state illustration in `registry/illustrations/` is made, so the set stays one family. The public rules are on the docs page Foundations → Illustration; this file is for whoever draws the next one.

## What an illustration is

A miniature of the RSSB screen the empty state stands in for, never drawn art.

- **Canvas**: 160 × 120 (`Canvas`), decorative (`aria-hidden`), shown by EmptyState in its `media` slot at size `md`, from the `sm:` breakpoint up. Below `sm` the icon holder shows instead.
- **Back card** (`BackCard`): the screen, 112 × 112, centred, `bg-surface`, `border-default`, `rounded-lg`, `shadow-subtle`, a window bar of three dots, then grey skeleton content 12 in from the sides.
- **Lifted card** (`LiftedCard`, optional): one card in front of the screen, 144 wide (8 in from the canvas edges, so it overhangs the back card), `shadow-float`. It holds the thing the screen is about: a claim, a search field, a payment.
- **Skeleton**: `Bar` (4 high, 8 for a figure), `Dot`, `Row`, `Tile`, `SlotRow`, `FillBar`, `ChartBars`, `CalendarGrid`, `SearchBar`, `Bubble`, `Composer`, in `bg-muted` or outlined in `border-default` / `border-soft`; grey RSSB Icons at 16 in `text-icon-default`.
- **One accent**: usually a `DashedSlot` (dashed `border-primary` where the missing thing goes, square or round, with an RSSB Icon at 16 that pops in when active) or a `DropZone`. For a state, a status holder instead: `IconHolder` (success, warning, error tint) or `SwapHolder` (error turning into success). Or the accent bar of `ChartBars`, the day of `CalendarGrid`, the caret of `SearchBar` / `Composer`, the bars of `Signal`, the fill of `Progress`. Never two accents.

## Rules

1. Compose from `parts.tsx` only. A new part goes in `parts.tsx`, documented in its header, and is used by at least one illustration.
2. RSSB preset classes only (the illustrations test runs the lint rules for component sources on every file). Every length on the spacing scale (`w-40`, `top-24`, `gap-8`); `calc()` only on tokens (the canvas size, the 6 rise, durations).
3. Icons only through the RSSB `<Icon>` at 16: bulk for the accent, linear for grey icons and error. No hand-drawn paths, no `<svg>`, no images, no text, no numbers. There is no cursor icon: the `Pointer` is a tap point.
4. Grey everywhere except the accent. No gradients, no characters, no emoji, no blur.
5. Light and dark come from the tokens: never a colour that only works on white.
6. Original drawings: a new screen for each scenario, never a copy of someone else's illustration.

## Motion

- **Trigger**: the illustration comes alive while the EmptyState's main action (the last child of `[data-slot=actions]`) is hovered or keyboard-focused. Outside an EmptyState (the docs gallery, tests) `active` on the Canvas sets `data-active` and plays the same.
- **Two layers.** State: Tailwind classes give the rest and active look and the transitions between them (`group-has-[…]/empty-state:` and `group-data-[active=true]/illustration:` variants, spelled out once in `parts.tsx`). Choreography: keyframes in `MOTION_CSS` (one hoisted `<style>` per page, inside `prefers-reduced-motion: no-preference`), started by `data-motion` on a part.
- **Vocabulary**: a tap point glides in and presses the slot (`Pointer`); the slot fills; its icon pops with a slight overshoot (`pop`); a status holder bumps (`bump`); a field shakes "no" (`Shake`, early or late); bars and rows appear or slide up 4 (`Appear`, `FillBar`, `SlotRow`); a caret types and the text clears (`type`); the lifted card rises 6. At rest only the lifted card floats (±2, 4.8 s) and carets blink.
- **Timing**: steps of `duration-fast` (150 ms) on `ease-standard`, staggered with the `at` / delay steps (1, 2, 2.5, 3, 3.5, 4); a story takes 600 to 750 ms. Delays apply on the way in; leaving reverses at once.
- **Reduced motion**: no keyframe, no transition, no idle loop, no pointer. The state still changes on hover and focus, at once.

## Adding one

1. `registry/illustrations/<name>.tsx`: one exported `<Name>Illustration({ active, className })` that returns a `Canvas` with `name="<name>"`. Header comment: the screen it shows and its story.
2. Export it from `index.ts`, add it to `SET` in `app/foundations/illustration/_gallery.tsx` and `page.tsx`.
3. Use it in an EmptyState example where it fits, in place of an `RSSB-GAP: illustration` marker.
4. Run `npm run test:components -- --only illustrations` and look at it in light and dark, at rest and active.
