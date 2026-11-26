# SearchField: intentional differences from Figma (internal review)

Figma source: Eric's "Search" `2230:697` (`State=Default` `2230:696`, `State=Active` `2230:698`), field box from INPUT ✅ `374:4251`; the standalone "search icon" `2249:8083` is not used. Comparison image: `figma-vs-code.png` (Figma @2x shown at 1x on the left; code @2x, md, 264 wide, light and dark on the right). UX authority: `audit/benchmarks/DECISIONS-forms.md` (ids below), then `audit/benchmarks/search-field.md`, then `audit/briefs/search-field.md`.

| # | What | Figma | Code | Why (decision) |
|---|---|---|---|---|
| 1 | Field look | grey fill `#F5F5F5`, no border (1.09:1) at rest; 2px `#E5E7EB` border when "Active" (1.14:1) | the Input field box: `bg-surface`, 1px `border-strong` (5.03:1 light), `radius-md`, no shadow | D-F7, D-Q4, WCAG 1.4.11 |
| 2 | Height, radius, padding | 42, radius 10, padding 12 | sm 36 / md 40 / lg 48 (`control-*-height`, equal to Button per size, tested in one row), `radius-md` 8, 12 from the outer edge (space-12 minus the border) | D-F9, size parity |
| 3 | Magnifier | Solar magnifier, grey | Iconsax `search-normal` (RSSB Icon), 16 at sm / 20 at md and lg, `icon-default`, `aria-hidden`; `text-neutral-disabled` when disabled | D-Q2, audit §8 #39 |
| 4 | Clear | Solar close-circle bold duotone, 24×24 hit area | `close-circle` (RSSB Icon) in `icon-strong`, as an icon FieldAction: hit area as tall as the box inside its border (34 / 38 / 46), radius-sm square inset 4 fills `bg-muted` on hover, focus ring on that square; shown only with a value; named "Clear search" (clearLabel); focus back to the input | D-Q1, D-F10 |
| 5 | Value and placeholder type | 14/18.23, value 500 `#000000`, placeholder "Search anything" | value `caption-regular` (sm) / `content-regular` (md, lg) in `text-primary`; placeholder `text-muted`, specific ("Member ID or name"); dev warning on a hidden label with no placeholder and on a label that is just "Search" | D-Q3, audit §8 #24 |
| 6 | States | Default, Active (focus and filled mixed) | empty, filled, hover (`border-primary`), focus (`border-primary` + 2px `border-focus` ring 2px away), error (`border-error` + message above), disabled (`bg-subtle`, no Clear) | D-F7, D-Q4 |
| 7 | Label | none | `label` required, specific; hidden by default (`hideLabel`), names the input and the `<search>` landmark; no "(required)"/"(optional)" | D-F3 exception, D-Q3, D-Q4 |
| 8 | Landmark | none | `<search role="search">` named by the label (aria-labelledby); `landmark={false}` renders a div for searches inside other landmarks (table toolbars) | D-Q4, APG landmarks |
| 9 | Submit | none | `submitLabel` draws an RSSB Button 8 after the box, outside it, inside the landmark, at the field's `size`; `submitVariant` primary / secondary / outline; never a magnifier button inside the box | D-Q2 |
| 10 | Keyboard | n/a | Enter runs `onSearch` (and stops an enclosing form submitting); Escape with a value clears, keeps focus, runs onClear and stops there; Escape in an empty box propagates; Tab: input, Clear, submit | D-Q4, Carbon |
| 11 | Native clear button | n/a | WebKit/Blink `::-webkit-search-cancel-button` and decorations hidden; one Clear | D-Q4 |
| 12 | Width | fixed 264 | fills its container; input has no intrinsic width (`w-0` + `flex-1`), so a long submit label at 390 shrinks the box instead of overflowing | brief §4, DESIGN.md principle 4 |
| 13 | Results status | n/a | product-side polite `role="status"` region, 300 ms after typing stops for live searches (examples: claims, roster) | D-Q4 |
| 14 | Dark theme | none | every part from semantic tokens (dark values are proposals in tokens) | system |
| 15 | Mobile | n/a | page pattern: full-width lg SearchField + ghost "Cancel" Button at lg, focus back to the opener | benchmark §3.5 |
| 16 | Suggestions | n/a | not a SearchField mode: a combobox gap (spec rule 11) | benchmark §5 |
