# Tag: intentional differences

| What | Canonical | Built | Why |
|---|---|---|---|
| Height | 24 (both) | 28 / 36 | Size parity: md sits in filter bars beside sm Buttons and Selects (36) and reaches 40 on touch; 24 tags with 16 × targets fail the RSSB tap rule. |
| Label | 12px | 14px | RSSB minimum body size for Kinyarwanda / French readers. |
| Selected look | Untitled draws a checkbox inside | tick-circle + bg-primary-subtle + border-selected | A checkbox inside a button nests interactive roles; the tick keeps the state readable without colour. |
| Removable and selectable together | Untitled allows | one or the other (dev warning) | Two controls in one chip is hard to operate and to name. |
| Avatar / dot / count slots | Untitled | none (leadingIcon only) | No product need yet; counts go in the label. |
| Disabled selected fill | — | stays bg-primary-subtle | check:contrast fade rule: bg-subtle in dark has more contrast than the dark primary-subtle. |
| Label wrapping | nowrap | wraps in narrow columns | No horizontal overflow at 390 with French labels. |
