# Segmented control: intentional differences

| What | Reference | RSSB | Why |
|---|---|---|---|
| Semantics | tabs (both references) | radio group, native radios | the brief: it changes one view, it does not own panels; free keyboard and form data |
| Chosen tile edge | shadow only (AlignUI) | 1px `border-strong` | the choice must not rest on a white-on-near-white fill (WCAG 1.4.11); Untitled's minimal style also rings the tile |
| Track edge | none (AlignUI) | `border-default` | in dark `bg-subtle` equals `bg-surface`, so the track needs an edge to show on a card |
| Idle label | soft-400 | text-secondary | 4.5:1 text contrast |
| Heights | 36 single size | sm 36 / md 40 | size parity with Button and Input |
| Sliding tile | animated | static tile per option | no measuring script; colours transition over duration-fast |
| Hover | label only | label only | a hover fill would read like the chosen tile in dark (bg-muted = bg-raised) |
