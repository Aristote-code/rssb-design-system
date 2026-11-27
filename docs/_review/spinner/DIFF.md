# Spinner: differences from Figma and the brief

Internal review file; never linked from the docs. Figma: Button Loading `354:1507` / `354:1531` / `354:1555`, spinner frame `354:1512` (hidden behind the "Loading button" boolean). Image: `figma-vs-code.png` (Figma shows no visible spinner), `reference-compare.png`.

| # | Figma / brief | Code | Why |
|---|---|---|---|
| 1 | Spinner only inside Button, hidden boolean, 10.5 glyph on half pixels | Standalone Spinner at 16 / 20 / 24, the Button's own drawing (ring + quarter arc on a 16 grid) | Brief §1, B7; one drawing for both |
| 2 | Colour `#2C1E9F` hard-coded | `tone="brand"`: `bg-progress` arc on a `bg-muted` ring; `tone="current"`: currentColor | 3:1 in both themes (bg-progress note) |
| 3 | Brief: `size` "sm" / "md" / "lg" | `size` 16 / 20 / 24 (numbers, as Icon) | No `spinner-*-size` tokens; the sizes are the icon boxes; sm/md/lg would suggest Button parity, but Button lg's spinner is 20 |
| 4 | Brief: `label` default "Loading", `showLabel` default false | `label` required, `showLabel` default true | D-L2; words from the translation files, never an English default |
| 5 | Brief: `tone` default "current" | default "brand" | Untitled draws the brand arc on a grey track; the in-button case is Button `loading` |
| 6 | Brief: page spinner delay 400 ms | `LOADING_DELAY_MS` 1000, `LOADING_MIN_VISIBLE_MS` 500, `useLoadingDelay` hook | D-C3 |
| 7 | Brief: no track ring | Ring kept (Button draws one at 30%; Untitled `line-simple` has a track) | Reuse the Button drawing; canonical |
| 8 | Label colour not specified | `text-secondary`; `current` inherits | Untitled `text-secondary`; DESIGN role table |
| 9 | Button turns the whole `<svg>` | The Spinner turns an inner `<g>` (`origin-center`) | The spinner's box stays 16/20/24 while it turns, so a label or centred layout beside it never shifts. Same drawing and timing as Button. |
