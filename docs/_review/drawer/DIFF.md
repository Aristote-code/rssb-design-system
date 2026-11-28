# Drawer: intentional differences (internal)

| What | Reference | RSSB | Why |
|---|---|---|---|
| Width | 400 in both | 440 | No drawer-width token (RSSB-GAP marker in drawer.tsx); dialog-sm-width is the closest and leaves room for Kinyarwanda and French |
| Bottom sheet on phones | neither reference shows one | none | The brief: only if both references show it |
| Side | right (left-to-right only) | end edge (logical) | Mirrors in right-to-left languages |
| Close button | Untitled 36, AlignUI compact | Button ghost iconOnly md 40 | Same as Modal (D-D4) |
| Edge | AlignUI border-l, Untitled ring | shadow-float only | DESIGN.md elevation for overlays; a line is invisible on the scrim |
| Scrim blur | both blur | none | No blur token |
| Close motion | both slide out | closes at once | No keyframe tokens; opening slides via a transition |
| Scrim click with fields | both close | ignored when the drawer holds a field | Same rule as Modal (D-D5): a stray click never loses typed data |
