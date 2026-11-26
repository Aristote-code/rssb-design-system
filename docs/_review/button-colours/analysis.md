# Button colour rebalance — analysis

Measured 2026-11-26 from AlignUI v1.2 (live probe of alignui.com/docs/v1.2/ui/button, read-only) and Untitled UI (saved computed styles).

## AlignUI v1.2 (md 40px, radius 10, Inter 500 14px)

| Variant | Rest | Hover | Pressed | Focus |
|---|---|---|---|---|
| Primary filled | `#335cff`, white label | `#2547d0` (1.42:1 step) | = hover (no pressed style) | 2px white + 4px `rgba(71,108,255,.10)` halo |
| Neutral stroke | white, 1px inset ring `#ebebeb` (1.19:1), shadow `0 1px 2px rgba(10,13,20,.03)`, label `#5c5c5c` (6.69:1) | fill `#f7f7f7`, label `#171717`, ring and shadow removed | = hover | ring `#171717` + white gap + grey halo |
| Neutral ghost | transparent, `#5c5c5c` | `#f7f7f7` fill, `#171717` label | = hover | as stroke |
| Error filled | `#fb3748`, white | `#d02533` (1.44:1 step) | = hover | white gap + red 10% halo |
| Error stroke | white, full red ring `#fb3748`, red label | red 10% fill, ring removed | = hover | red ring + red halo |
| Disabled (all) | `#f7f7f7` fill, `#d1d1d1` label | — | — | — |

Dark: stroke `#171717` with `#262626` ring and `#a3a3a3` label.

## Untitled UI (md 40px, radius 8)

- Secondary: white, ring `#d5d7da` (1.44:1), 5% shadow, label `#414651` (9.46:1).
- Destructive secondary: white, soft red ring (~1.9:1), label `#d92d20`.
- Hover is one shade.

## Why ours felt heavy before

- Outline: 5.03:1 edge (`border-strong`) and a near-black label (18.19:1).
- Primary pressed jumped to primary-800 (1.70:1 from rest).
- Destructive-confirm hover jumped to error-800 (1.81:1), pressed to error-900.
- Destructive: 4.34:1 full-red edge around a red label.
- Ghost turned indigo on hover with no fill.
- Red buttons had an indigo focus ring.

## WCAG basis

WCAG 1.4.11 asks 3:1 only of what is needed to identify a control. A text label identifies a Button, so its edge only needs to stay visible. Inputs, selects, checkboxes and radios keep `border-strong` at 3:1, unchanged.

## After (light, dark in brackets; ratios are label on fill unless noted)

| Variant | Rest | Hover | Pressed | Disabled | Focus ring |
|---|---|---|---|---|---|
| primary | white on primary-600, 9.33 | primary-700, 11.71 (primary-500) | primary-700, 11.71 (primary-700) | unchanged | indigo |
| outline | white, edge neutral-300 1.52, `shadow-control`, `text-secondary` 8.43 (edge neutral-600 1.90, label 10.58) | `bg-muted` + `text-primary` 16.51 (11.97) | `bg-muted-hover` + `text-primary` 14.67 (8.02) | edge neutral-200, no shadow, label 5.03 (4.41) | indigo |
| ghost | `text-secondary` 8.43 | `bg-muted` + `text-primary` 16.51 | `bg-muted-hover` 14.67 | 5.03 | indigo |
| destructive | white, edge error-200 2.01, shadow, `text-error` 6.28 (edge error-700 2.55, label 6.71) | error-50, 5.68 | error-100 + error-800 label, 8.10 | edge error-100 1.40, label 3.77 | red |
| destructive-confirm | error-700, 6.28 (11.37) | error-750, 8.48 (error-900, 16.12) | error-750, 8.48 | unchanged | red |
| secondary, tertiary | unchanged | unchanged | unchanged | unchanged | indigo |

Red ring: light 6.28:1 on white, 5.70 on `bg-muted`, 5.68 on `bg-error-subtle`; on the light confirm fill the 2px white gap separates ring and fill (6.28:1). Dark: 7.61 / 6.71 / 5.26 on page / surface / raised, 4.76:1 on the dark confirm fill.

Tokens new: `error-750`, `border-soft`, `border-soft-disabled`, `border-error-soft`, `border-focus-error`, `shadow-control`. Changed (light): `bg-primary-pressed`, `bg-error-hover`, `bg-error-pressed`, `border-error-disabled`. See PROPOSALS §13.

Choices: outline edge is neutral-300 (Untitled level) rather than AlignUI's fainter 1.19:1; destructive edge uses Untitled's soft red (error-200) rather than AlignUI's full red, since the brief asked for less contrast; primary/confirm pressed = hover, as AlignUI.
