# Chart: measurements (AlignUI | Untitled | RSSB)

AlignUI v1.2 has no chart component in the local extract (`reference/alignui/INDEX.md`). Untitled UI from `reference/untitledui/components-line-bar-charts/catalogue/*.tsx.txt` and `components-pie-charts/catalogue/*.tsx.txt`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Plot height | none | `h-60` 240 (line, bar), pie `height={240}` | `chart-md-height` 240 (default); sm 160, lg 320 |
| Tick labels | none | `text-xs` 12, `text-tertiary`, no axis or tick lines | `label-sm` 12/16, `text-muted`, no axis or tick lines |
| Gridlines | none | horizontal only, `utility-neutral-100` | horizontal only, `border-default`; baseline `border-soft` |
| Legend | none | top right, vertical on desktop | under the title, wraps; beside the donut with value and share |
| Bar | none | `maxBarSize` 32 desktop / 16 mobile, top radius 6 | at most 24, `radius-sm` 4 data end, 2 between touching bars and segments |
| Line | none | `strokeWidth={2}`, area gradient at 0.1 | 2 line, area wash 0.1 flat, 4 end dot with a 2 surface ring |
| Pie | none | outer 120, inner 60, no stroke, legend right | outer 120 (md), ring 36, 2 gaps, total in the centre |
| Tooltip | none | `ChartTooltipContent` (code not in the extract) | Tooltip surface: `bg-raised`, `border-default`, `shadow-float`, `radius-md`, 12 x 8, caption-regular |

Intentional differences: bar cap 24 and radius 4 (dataviz mark rule, RSSB radius scale), a visible summary line and View as table toggle (accessibility), legend under the title (reads in order on a phone), patterns past four series, horizontal bars with the name above the bar on narrow screens.
