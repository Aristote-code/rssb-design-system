# Textarea: intentional differences from Figma (internal review)

Figma sources: INPUT ✅ `374:4251`, `Type=Text area`: Default `374:4389`, Disabled `374:4400`, Hover `374:4411`, Focused `374:4422`, Destructive `374:4433`; field frames `374:4397` … `374:4441`; hint `374:4443`; label row `374:4436` with marker `374:4440`. Sandra's draft `305:69979` (duplicate, copy only). Comparison image: `figma-vs-code.png` (Figma @2x crop of the text-area half of `374:4251` left; code @2x light and dark right, same order: Default, Disabled / Hover, Destructive / Focused, cells 320 wide). UX authority: `audit/benchmarks/DECISIONS-forms.md` (ids below), then `audit/benchmarks/textarea.md`, then `audit/briefs/textarea.md`.

| # | What | Figma / brief | Code | Why (decision) |
|---|---|---|---|---|
| 1 | Height | fixed 154 (off the 4px grid) | `rows` (default 4 → 112: 4 × 24 + 2 × 8); 1 row = 40, the md Input / Button height (tested in one row); 2 → 64, 8 → 208 | D-T4, brief §4, recheck I8 |
| 2 | Growth | none | without `maxRows`: vertical resize only, never below `rows` lines; with `maxRows`: grows a line at a time from `rows` to `maxRows`, then scrolls; the page does not jump while it grows; the caret line stays in view | D-T4 |
| 3 | Width | 320 fixed / HUG | fills its container; narrow through layout `className` | brief §9 #2, recheck I9 |
| 4 | Edge | Gray/300 `#D0D5DD` remote style (1.47:1) | `border-strong` (5.03 light / 4.81 dark on raised) | D-F7, WCAG 1.4.11 |
| 5 | Padding | 10 / 14 | `space-8` / `space-12` from the outer edge (padding minus the 1px border, on the textarea): the first line sits where an md Input's value sits | D-T4 |
| 6 | Hover | Primary edge | `border-primary`; none on read-only, disabled, error, over the limit | D-F7 |
| 7 | Focus | stacked shadows + 3px `#D7D3F4` ring | `border-primary` edge + 2px `border-focus` outline 2px away (the Field focus layer, which follows the textarea as its peer) | D-F7, DESIGN.md focus |
| 8 | Error | Error200 edge (2.01:1), "Destructive", no message | `border-error` (also on hover and focus) + message above the box: status-error icon (aria-hidden), hidden translated "Error:", `text-error`; `aria-invalid` | D-F5 |
| 9 | Hint and error position | helper under the box; brief: error and counter in a footer row under the box | label → hint (4) → error (4) → box (8) → count (8); aria-describedby = error, hint, count | D-F2 |
| 10 | Required marker | `*` in Error (hidden) + "(Required)" | "(required)" / "(optional)" in words, `text-muted`; "(required)" aria-hidden (aria-required says it); none on read-only or inside a Fieldset | D-F3 |
| 11 | Label | none in the variant set; brief `hideLabel` | always a visible label above the box; no `hideLabel` prop (aliased to "nothing") | D-F1 |
| 12 | Character limit | none in Figma; brief: native `maxLength` (hard stop) + `showCount` | soft `characterLimit`: typing and pasting past it keep every character; `maxLength` and `cols` are left out of the props (lint flags them through aliases; a dev warning if passed anyway) | D-T1 |
| 13 | Count | brief: "120 of 500 characters" at the end of the error row | under the box, start-aligned, in words: "You have 120 characters remaining" / "You have 12 characters too many" (singular for 1, thousands separated), `caption-medium` `text-muted`, `text-error` when over; translated through `TextareaTextProvider` (functions of the count, for plurals) | D-T2 |
| 14 | Over the limit | brief: impossible (hard stop) | count `text-error`, box `border-error`, `aria-invalid`; the form refuses on submit with "{Label} must be {n} characters or less" (examples) | D-T1 |
| 15 | Count announcement | brief: live region at 50 / 20 / 0 left | one polite `role="status"` that says the count once typing pauses for 1 s; never per key; empty until the person types | D-T3 |
| 16 | Count threshold | none | `countThreshold` (0–1): the count's line is kept (visibility hidden), not described and not announced until the share is reached; dev warning when there is no hint to state the limit | D-T2 |
| 17 | Placeholder | "Enter a description..." (an instruction) | only a short example, `text-muted`; instructions go in the hint | D-F1, GOV.UK |
| 18 | Disabled | Neutrals50 fill + Gray/300 edge | `bg-subtle`, `border-strong-disabled`, `text-neutral-disabled`, not-allowed cursor, no resize handle; label keeps `text-secondary` | D-F7 |
| 19 | Read-only | not in Figma; brief `bg-subtle` | no fill, `border-default`, `text-primary`, focusable with the ring, scrollable, resizable, submitted | D-F8 |
| 20 | Shadow | Shadow/xs | none | D-F7 |
| 21 | Size prop | none | none: the type is the md field type (content-regular 16/24); height from `rows` | brief §3, D-T4 |
| 22 | Resize handle corner | n/a | the textarea fills the box inside its border, so its scroll bar and resize handle sit at the box's edge. Chrome draws the resize grip square in the corner, so on a radius-md box its tip touches the inside of the rounded border, as on any rounded native textarea | native control |
| 23 | Enter | n/a | adds a line, never submits (tested in a form); Tab leaves the field | D-T4 |
| 24 | Dark theme | none | every state from semantic tokens | system |
| 25 | Wrapping | fixed frames | labels, hints, errors and the count wrap (tested with a long French label at 390) | DESIGN.md principle 4 |
