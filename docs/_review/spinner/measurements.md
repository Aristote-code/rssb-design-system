# Spinner: measurements (AlignUI | Untitled | RSSB)

Internal review file; never linked from the docs. Measured from the local extracts only.

Sources:
- AlignUI v1.2: no spinner component. Closest is Progress Circle (determinate): `reference/alignui/ui-progress-circle/catalogue/01-overview.*`, `02-size.*`, source `catalogue/source/*.txt` (stroke widths 4.5 to 6.7 by size).
- Untitled UI: Loading indicators, `reference/untitledui/components-loading-indicators/catalogue/` (`02-line-simple`, `03-line-simple-with-label`, `08-sizes`, source `install/components/application/loading-indicator/loading-indicator.tsx.txt`).
- RSSB: Button loading spinner (`docs/registry/ui/button.tsx`, `Spinner()`), reused drawing.

| Property | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Kind | determinate ring with % inside (no indeterminate spinner) | indeterminate: `line-simple` (arc over track), `line-spinner` (arc only), `dot-circle` | indeterminate arc over a ring (Button drawing) |
| Sizes | ring 32 to 80 | sm 32, md 48, lg 56, xl 64 (`size-8/12/14/16`) | 16, 20, 24 (icon-16/20/24): the Icon rule, Button parity |
| Stroke | 4.5 to 6.7 | 4 on a 32 viewBox (12.5%) | 2 on a 16 viewBox (12.5%): 2 / 2.5 / 3 px |
| Arc length | value | about a quarter (dashoffset 75 of 100) | a quarter (`M14 8a6 6 0 0 0-6-6`) |
| Track | `bg-soft-200` grey | `text-bg-tertiary` grey | brand: `bg-muted`; current: currentColor at 30% (Button) |
| Arc colour | information blue | `fg-brand-primary` | brand: `bg-progress`; current: currentColor |
| Rotation | none | Tailwind `animate-spin` (1 s linear) | `motion-safe:animate-spin` (1 s linear), still under reduced motion |
| Label | none | optional, below, gap 16 (`gap-4`), 14/20 500 `text-secondary` (`03-line-simple-with-label.anatomy.json`: svg 48, gap dy 16, span 14px/20px/500) | required, beside, gap 8 (`space-8`), `caption-medium` (16) or `content-accent` (20, 24), `text-secondary`; shown by default |
| Accessibility | n/a | none (FAQ: decorative svg, no role) | `role="status"` wrapper holding the label; svg `aria-hidden` |

Departures from the references, with the reason:
- Label beside, not below: RSSB spinners are 16 to 24 and sit in rows, lines and card bodies; Untitled's 32 to 64 page loaders stack. A label beside a 16 to 24 mark reads as one line, like an icon and its text.
- Label shown by default and required (Untitled: optional): DECISIONS D-L2, NN/g "explain with text"; no English default leaks into rw/fr products.
- Sizes 16/20/24 (numbers, as Icon `size`): the brief's sizes; no `spinner-*-size` tokens exist and the icon tokens already are these boxes.
- Default tone brand (the brief said current): canonical (Untitled draws the brand arc on a grey track); the in-button case is Button `loading`.
