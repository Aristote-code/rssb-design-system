# T16 measurements: link buttons (AlignUI, Untitled) and the Card subtle fill in dark

Internal review file. Measured from the local extracts only (`reference/`, see `reference/README.md`); no live site was opened.

Sources:
- AlignUI v1.2 Link Button: `reference/alignui/ui-link-button/catalogue/` (anatomy of 02-gray, 04-primary, 05-error, 07-size, 08-underline, 09-with-icon, 10-disabled; component source `source/link-button.tsx.txt`).
- Untitled UI: `reference/untitledui/components-buttons/catalogue/05-link-color-buttons-example.*`, `06-link-gray-buttons.*` (anatomy, light and dark), component source `install/components/base/buttons/button.tsx.txt`, theme `reference/untitledui/source/styles/theme.css`.

## 1. Link button

| Property | AlignUI Link Button | Untitled `link-color` / `link-gray` | RSSB `Button variant="link"` (chosen) |
|---|---|---|---|
| Sizes | `medium` (default), `small` | xs, sm, md, lg, xl | `sm`, `md` (default), `lg` (= md) |
| Type | medium 14/20 weight 500; small 12/16 weight 500 | xs, sm, md 14/20 weight 600; lg, xl 16/24 weight 600 (their button label sizes) | sm `caption-bold` 14/20/700; md, lg `content-bold` 16/24/700 (the text styles it sits beside; 700 is RSSB's button label weight, as each reference uses its own button weight) |
| Height | the line height: 20 (medium), 16 (small) | the line height: 20 (xs-md), 24 (lg, xl) | the line height: 20 (sm), 24 (md, lg); sm target 24 through a ::before 2px above and below (WCAG 2.5.8) |
| Padding, border | none | none (`p-0!`, `noTextPadding`) | none, no border (the boxed variants keep their 1px transparent border) |
| Label start | at the button's left edge | at the button's left edge | at the left edge: measured 0px, `button.test.mjs` 4d |
| Icon size | medium 20, small 16 | 20 (xs 16) | sm 16, md and lg 20 (the Button icon sizes) |
| Icon gap | 4 (`gap-1`) | 4 (xs-md), 6 (lg, xl) | `space-4` at every size |
| Underline at rest | none (`decoration-transparent`), or always with `underline` | none (`decoration-transparent` on the text span) | always on, `currentColor`, offset 4 |
| Underline on hover | `decoration-current` (appears) | appears, a lighter tone (`fg-brand-secondary_alt`, `fg-quaternary`) | stays |
| Underline offset | 3px | 3px (xs, sm), 4px (md-xl) | 4px (`underline-offset-4`; 3px has no class) |
| Colours | gray `text-sub-600` (#5c5c5c), black, primary `primary-base` (#335cff), error, modifiable | link-color `text-brand-secondary` (#6941c6, dark #d4d4d4), link-gray `text-tertiary` (#525252, dark #a1a1a1); link-destructive | one colour: `text-link` (indigo, the link colour); no gray or red link |
| Hover | primary: `primary-darker` (#2547d0); gray: no colour change | one step darker: #6941c6 to #53389e; #525252 to #404040 | `text-link-hover` (one step darker) |
| Pressed | none | none | `text-link-hover` (same as hover, the Button rule) |
| Focus | no ring (outline transparent); focus-visible underline and gray to `text-strong-950` | `outline-2 outline-offset-2` in the brand colour, around `rounded` (4px) | the RSSB ring: 2px `border-focus`, 2px offset, `rounded-sm` (4) |
| Disabled | `text-disabled-300` (#d1d1d1), no underline, `pointer-events-none` | `opacity-50`, not-allowed cursor | `text-link-disabled`, no underline, not-allowed cursor, out of the tab order |
| Loading | none | spinner (generic button) | spinner before the label (as every variant), 16 / 20 |
| Link rendering | `asChild` | `href` renders a React Aria Link | `asChild` with an `<a>`, as every variant |

Decisions:
- **Underline at rest.** Both references hide it at rest by default; AlignUI documents `underline` (always on) as an option. RSSB takes the always-on option: indigo text against `text-primary` is only 1.95:1 (light) and 2.08:1 (dark), so inside or beside a sentence the colour alone would not meet WCAG 1.4.1, and D-C4 says colour is never the only text cue. It matches RSSB's own error summary links (underlined at rest). Hover keeps the underline and darkens the label one step, as both references darken it.
- **Size = type only.** sm is caption-bold with 16 icons (card footers, beside caption text), md content-bold with 20 icons (beside body copy), lg draws as md: there is no larger body style. The height is the line height so a line holding the link keeps its height (fixture `inline-sm` / `inline-md`: 3 lines measure 60 and 72); the label sets the flex baseline (`items-baseline`, icons `self-center`) so it sits on the sentence's baseline with or without an icon.
- **One colour.** No gray or error link: indigo text means a link (D-C4) and a red link is not needed (no destructive link in RSSB; destructive actions open a confirmation).
- **No icon-only link.** A link Button always shows its label; the component warns in development and the fixtures have no icon-only link case.

## 2. Card `subtle` in dark

| | Light | Dark |
|---|---|---|
| `bg-surface` (the card) | white #ffffff | neutral-800 #1a222c |
| `bg-subtle` | neutral-50 #f9f9fb, 1.05:1 from the card | neutral-800 #1a222c, 1.00:1: no visible fill (the bug) |
| `bg-muted` (candidate) | neutral-100 #f2f4f7, 1.10:1 | neutral-700 #2a3442, 1.27:1, one step lighter |
| `bg-page` (chosen for dark) | white, 1.00:1 (unusable in light) | neutral-900 #10161d, 1.13:1, one step darker |
| Untitled inset (`bg-secondary` on `bg-primary`) | #fafafa on white, 1.04:1 | #171717 on #0a0a0a, 1.10:1 |

Chosen: `bg-subtle` in light (unchanged), `bg-page` in dark, by a dark-only class pairing in `card.tsx` (`dark:bg-page` and the same `prefers-color-scheme` condition tokens.css uses). `bg-subtle` itself is not changed.

Why `bg-page` and not `bg-muted`:
- It keeps the light direction: the group is a recess, one step darker than the card, as `bg-subtle` is in light. `bg-muted` is the same value as `bg-raised` in dark, so the group would read as raised (a menu).
- Its step from the card (1.13:1) is closest to Untitled's dark inset (1.10:1).
- `bg-muted` would hide what sits on it: chips and tags, Skeleton shapes and the ProgressBar track are `bg-muted`; `border-default` is not named for `bg-muted` (1.49:1 there) but is for `bg-page` (2.16:1); and a subtle group in a dialog (`bg-raised`, neutral-700) would vanish on `bg-muted` but shows on `bg-page`.
- Text: `text-primary` 17.30, `text-secondary` 12.00, `text-muted` 6.96 on `bg-page` in dark (their usage notes name `bg-page`); `text-link` 8.32.

Screenshot of the rejected candidate: `after/card-subtle-dark-alt-bg-muted.png`.
