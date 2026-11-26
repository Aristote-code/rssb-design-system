# Select: intentional differences from Figma (internal review)

Figma sources: there is no Select component. The trigger is INPUT ✅ `374:4251` with `Show Dropdown` (Default `374:4356`, Hover `374:4277`, Focused `374:4303`, Destructive `374:4330`, Disabled `374:4252`) and the hidden `Arrow_Square_Down` `374:4378`; the list is Sandra's "Input dropdown menu" `301:54877` with menu items `375:2961`. Comparison image: `figma-vs-code.png` (Figma @2x left: the field set and the menu items; code @2x right: hover, focus and focus + error, light and dark). UX authority: `audit/benchmarks/DECISIONS-forms.md` (ids below), then `audit/benchmarks/select.md`, then `audit/briefs/select.md`.

| # | What | Figma | Code | Why (decision) |
|---|---|---|---|---|
| 1 | Component | Input with a `Show Dropdown` boolean and a hidden menu nested in every Input variant | its own `Select` (`select.tsx`) with `SelectItem` and `SelectGroup`; Input holds no menu | benchmark §4 row 1 |
| 2 | List | custom popover (`301:54877`): radius 10, padding 4/2, no shadow, 272 high, custom scroll bar | the browser's / operating system's own list: the phone's picker (iOS wheel, Android list), the browser's list on a computer | D-S1 |
| 3 | Option rows | 44 / 72 tall, padding 10 / 14, highlighted `bg-primary-subtle` + primary text, hidden tick, disabled grey, destructive red row | native options: text only; `bg-surface` + `text-primary` where the browser lets a page colour them (Chrome / Edge on Windows, Firefox); no highlight or tick of ours; disabled options greyed by the browser | D-S1, D-S3 |
| 4 | Option description, leading icon per option, separator | `375:2969`, `375:2963`, divider row | not offered (`SelectItem` is text; groups are `optgroup`) | D-S3 |
| 5 | Groups | none in Figma; brief had `SelectGroup` + `SelectLabel` | `SelectGroup label` = native `optgroup`, one level | D-S3 |
| 6 | Arrow icon | `Arrow_Square_Down` vuesax 20, hidden | `chevron-down` RSSB Icon, 16 at sm / 20 at md and lg, `icon-default` (`text-neutral-disabled` when disabled), `aria-hidden`, no rotation | D-S1, D-S3 |
| 7 | Hit area | arrow is a separate frame | the native select covers the whole box inside its border; the icons are drawn under it, so a press on the chevron or the padding opens the list | D-S1 (my call on the geometry) |
| 8 | Placeholder | "Select" (brief) | first `<option value="" disabled>` "Select a" + noun, `text-muted` while shown (`data-placeholder`); fails `required`, never sent; no pre-selection unless a `defaultValue` is given | D-S2 |
| 9 | Height | 44 (Medium only) | sm 36 / md 40 / lg 48 from `control-*-height` via FieldBox, equal to Button and Input per size (tested in one row) | D-F9 |
| 10 | Edge, radius, fill | Neutrals200 edge (1.24:1), radius 6 / 8, shadow xs | `border-strong`, `radius-md` 8, `bg-surface`, no shadow (FieldBox) | D-F7 |
| 11 | Hover / focus | Primary border; focus 3px `#D7D3F4` ring | hover `border-primary`; focus `border-primary` edge + 2px `border-focus` outline 2px away (FieldBox focus layer follows the select as its peer) | D-F7 |
| 12 | Open state | brief: `border-primary` + rotated chevron + `aria-expanded` | none in the page: the native list has no open state the page can style | D-S3 |
| 13 | Error | Error200 edge, no message | `border-error` (at rest, hover, focus) + message above the box with `status-error` + hidden "Error:"; `aria-invalid` | D-F5, D-F2 |
| 14 | Disabled | Neutrals100 / 200 / 500 | `bg-subtle`, `border-strong-disabled`, value / placeholder / chevron / icon `text-neutral-disabled`; label keeps `text-secondary` | D-F7 |
| 15 | Read-only | brief: not offered | not offered: Select has no `readOnly` (a native select cannot be read-only); lint flags it (prop alias) and points to a read-only Input with the chosen option's label, or the value shown as text; the page's "When the value can't be changed" example shows the Input | benchmark §4 ("Read-only Select not offered: keep"), D-F8 applies through Input |
| 16 | Label, hint, error order and markers | label above, helper below | label → hint → error → box; "(required)" / "(optional)" in words | D-F1–D-F3 |
| 17 | Long value | brief: one line with ellipsis | one line, `text-overflow: ellipsis` in the box; full text in the native list and as the value read by screen readers | brief §7 |
| 18 | Search row, multi-select rows, inline "RW" country mini-select | hidden `301:54741`, `295:14015`, `374:4366` | not part of Select; searchable lists are a future Combobox (gap reported), several choices are checkboxes | D-S4, benchmark §5 |
| 19 | Menu tokens | 272 high container | `menu-max-height`, `menu-min-width`, `menu-max-width` unused by Select | D-S5 |
| 20 | Dark theme | none | every state from semantic tokens; `color-scheme: dark` on the root lets the browser draw its list dark | system |
| 21 | When to use | not stated | spec rule: 2 or 3–7 compared options → RadioGroup; 8+ scannable → Select; hundreds / searched → Combobox (gap); several → checkboxes; dev warnings under 3 and over 100 options and when no placeholder or value is given | D-S4, D-S2 |
