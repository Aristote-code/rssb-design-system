# Scroll area: component brief

Wave C2 (display). A region with its own scrolling (a dropdown list, a dialog body, a wide table). Code name `ScrollArea`; file `docs/registry/ui/scroll-area.tsx`.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `375:3011` _Scroll bar (Length 25% / 50% / 75%) | DROPDOWNS `20:19`, canonical, unpublished by design (leading `_`) | **Wins.** A 16px gutter with 4px padding and an 8px thumb, radius 8, fill `Neutrals200`. |
| `295:14037` _Scroll bar | DRAFT - SANDRA `19:16` | Identical to the canonical (recheck Part 1). Nested in canonical Input via `295:14044` (C8). |
| `301:54877` Input dropdown menu | DRAFT - SANDRA | The only place a scroll bar is shown in use (boolean `Show _Scroll bar`, off by default). |
| `421:36165` Component 5 (Desktop) | DRAFT - SANDRA | A table with a horizontal scroll bar under it (visible in the render): second use case. |

## 2. Anatomy

```
<ScrollArea>          div, overflow region, tabindex when needed
  ├─ viewport          the scrolling content
  └─ scrollbar(s)      the browser's own (default)
```

Default build: a styled `div` with native `overflow: auto`, not a JavaScript scrollbar. Native scrolling keeps touch momentum, keyboard scrolling, zoom and screen-reader behaviour for free.

## 3. Props / variants

| Prop | Type | Default | Notes |
|---|---|---|---|
| `orientation` | `"vertical" \| "horizontal" \| "both"` | `"vertical"` | Which axis may scroll. |
| `label` | `string` | none | Required when the region is focusable (it has no focusable children); becomes `aria-label`. |
| `className` | `string` | | Layout only: `max-h-*`, `max-w-*`. |

Figma's `Length` property (25 / 50 / 75%) is not a prop: the thumb length follows the content.

## 4. Sizes and spacing

| Part | Token | Figma |
|---|---|---|
| Scrollbar width | browser "thin" (`scrollbar-width: thin`, about 8px), no token | 16 gutter, 8 thumb |
| Gutter | `scrollbar-gutter: stable` so content does not jump; no token | 4 padding |
| Thumb radius | browser | 8 on an 8 bar (4 is enough, recheck) |
| Content padding inside the viewport | set by the parent (`space-*`) | |
| Edge shadow when content is cut (optional) | none in v1 | none |

## 5. States

| State | Figma | Brief |
|---|---|---|
| Idle | yes | browser default thin bar |
| Hover / drag | no | browser |
| Focus-visible (region focused by keyboard) | no | added: ring `border-focus`, `focus-ring-width`, `focus-ring-offset`, inset by `focus-ring-offset` so it is not clipped |
| Overflowing vs not | no | bar only when content overflows (`overflow: auto`) |

## 6. Colour

| Part | Token | Notes |
|---|---|---|
| Thumb and track | browser default (no `scrollbar-color`) | Figma's `Neutrals200` thumb on white is 1.24:1 (8.1 #45), below 3:1 for a control. Native scrollbars are drawn and kept usable by the browser and the OS (high-contrast modes included). |
| Region background | inherits | |
| Focus ring | `border-focus` | |

If the team wants Figma's light custom thumb, it needs a token that meets 3:1 on every surface: `MISSING: scrollbar-thumb` (light {neutral-500}, dark {neutral-400}; 5.03:1 and 4.81:1), which is much darker than the Figma look (open question 1).

## 7. Behaviour and accessibility

- A scroll region with no focusable children must be reachable by keyboard: `tabIndex={0}`, `role="region"`, `aria-label` (axe "scrollable-region-focusable"). With focusable children (menu items, links), no `tabIndex`.
- Arrow keys, Page Up/Down, Home/End scroll the focused region (native).
- Never nest two vertical scroll areas; a dialog body scrolls, the dialog does not.
- Tables: horizontal scroll wraps the table, not the page (table brief); the first column may be sticky.
- Responsive: on touch devices the bar overlays and fades (OS behaviour).
- Reduced motion: `scroll-behavior: smooth` only under `motion-safe`.

## 8. Content

No copy of its own. The `label` names what scrolls: "Claim history", "Members table", "Terms and conditions".

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Custom 8px thumb `Neutrals200` | 1.24:1 | native scrollbar | 8.1 #45, §8 #36 |
| `Length` variants 25/50/75% (58/116/174, off grid) | | removed; length follows content | recheck `_Scroll bar` notes |
| Track has no auto layout; variant gap 10 with one child | | n/a in code | recheck `_Scroll bar` notes |
| Thumb radius 8 on an 8 bar | | browser | recheck |
| Duplicate set `295:14037` nested in canonical Input | | one component | C8, X1 |

## 10. Open questions

1. **Native or custom scrollbars?** Default native (accessible, no token). If the brand look is wanted, approve `MISSING: scrollbar-thumb` at a contrast that passes (darker than Figma), or accept a decorative thumb that fails 3:1.

## 11. Renders

- `shots/375-3011@2x.png` _Scroll bar.
- `shots/421-36165@2x.png` Component 5 (horizontal scroll under the table).
