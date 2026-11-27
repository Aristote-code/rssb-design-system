# Skeleton: differences from Figma

Internal review file; never linked from the docs. Figma: Daniel's Loading Indicators `424:466` (draft; the canonical LOADING INDICATORS page `20:7` is empty). Image: `figma-vs-code.png`.

| # | Figma | Code | Why |
|---|---|---|---|
| 1 | Fill `Primary300` at 20% (indigo tint) | `bg-muted` (neutral) | D-L4: indigo reads as content or selection |
| 2 | Radius 10 everywhere | `radius-sm` lines, `radius-md` blocks, `radius-full` circles | 10 off scale; radius by size |
| 3 | Loose rectangles in a group (53 blocks, 16 lines, 56 button) | Shapes in the real layout: text lines at the text style's line height (bar 12 / 16 / 24), blocks sized like the control (`h-control-md-height`) | Brief §9; mirror the layout |
| 4 | Static | Gentle pulse under `motion-safe`, still otherwise | D-L4 |
| 5 | Large media block beside the text | `block` with `aspect-video` or the media's own size | Same intent, sized by the layout |
| 6 | No accessibility | Shapes `aria-hidden`; `SkeletonGroup` with `aria-busy` and a hidden `role="status"` label | D-L4, brief §7 |
| 7 | Brief: 400 ms delay | `useLoadingDelay` (1000 / 500) | D-C3 |
