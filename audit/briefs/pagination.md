# Pagination: component brief

Wave C3 (navigation). Moves between pages of a long list (claims, contributions, members). Code name `Pagination`; file `docs/registry/ui/pagination.tsx`.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `421:27238` Pagination (Breakpoint Desktop `421:27239`, Mobile `421:27272`) | DRAFT - SANDRA `19:16` | **Wins** for structure: Previous / page numbers with an ellipsis / Next on desktop; "Page 1 of 10" with two arrow buttons on mobile. Previous and Next are instances of Button Type=Default (ghost), Medium. PAGINATION ✅ `20:39` is empty. |
| `421:31120` _Pagination number base (Default, Hover, Focused) | DRAFT - SANDRA | **Wins** for the page item: 40x36, radius 8, 14/20 500, gap 2 between items. |
| `1366:15964` Design/System/Pagination | DRAFT - ERIC `1343:16048` | Documentation of Sandra's component with anatomy and measurements (current page, ellipses, container radius 10, "Spacing 2", "Space-between", 40 / 36). **Corrects** the Previous arrow (←), which Sandra's instance draws as → (`421:31006` uses `arrow-right`). |
| `411:8113` Tables | DRAFT - SANDRA | Shows the pagination under the table (with `421:36165`). |

## 2. Anatomy

```
<Pagination>                         nav landmark
  └─ ol
      ├─ <PaginationPrevious>        ghost Button/link, arrow-left + "Previous"
      ├─ <PaginationItem>…           page links (current one marked)
      ├─ <PaginationEllipsis>        "…", not focusable
      └─ <PaginationNext>            ghost Button/link, "Next" + arrow-right
Compact (mobile):
      Previous (icon only) · "Page 3 of 10" · Next (icon only)
```

## 3. Props / variants

| Prop | Type | Default | Notes |
|---|---|---|---|
| `page` | `number` | required | Current page, 1-based. |
| `pageCount` | `number` | required | |
| `getHref` | `(page) => string` | none | Preferred: every page is a real link (shareable, back button works). |
| `onPageChange` | `(page) => void` | none | When pages are not URLs (client-side lists); items render as buttons. |
| `siblingCount` | `number` | `1` | Pages shown each side of the current one; first and last are always shown. |
| `size` | `"sm" \| "md"` | `"md"` | Item and Button height 36 / 40, matching the table toolbar's controls. |
| `layout` | `"auto" \| "full" \| "compact"` | `"auto"` | `auto` switches to `compact` below `MISSING: breakpoint-sm`. Figma Breakpoint Desktop → `full`, Mobile → `compact`. |
| `label` | `string` | `"Pagination"` | `aria-label` of the nav, e.g. "Claims pages". |

Figma `Type` (only "Page default") and `Shape` (only "Square") are dropped: one value each.

## 4. Sizes and spacing

| Part | Token | Figma |
|---|---|---|
| Page item | square, `button-sm-height` / `button-md-height` (36 / 40) by `size` | 40 wide x 36 tall |
| Item radius | `radius-md` | 8 |
| Item padding x | `space-8` (two-digit and three-digit pages grow) | 12 |
| Gap between items | `space-4` | 2 (`Spacing/xxs`) |
| Previous / Next | Button `ghost`, `size` same as items, `leadingIcon="arrow-left"` / `trailingIcon="arrow-right"` | Button Default Medium 40, arrow 16 |
| Groups (Previous, items, Next) | `justify-between`, minimum gap `space-16` | space-between, gap 20 |
| Item label style | `caption-medium` (current `caption-bold`) | 14/20 500 |
| Compact text | `caption-medium` | 14/20 500 |
| Container | none (the Table footer gives the edge and padding) | bordered frame, radius 10, padding 8/0 |

## 5. States

| State | Figma | Brief |
|---|---|---|
| Default | yes | yes |
| Hover | yes (`421:31127`) | yes |
| Focus-visible | "Focused" = 3px `#D7D3F4` ring + shadow (`421:31133`) | standard focus ring |
| Current page | uses the **Hover** variant (`421:31199` in the bar) | its own state, `aria-current="page"` |
| Disabled Previous / Next (first / last page) | no | Previous on page 1 and Next on the last page are rendered disabled (Button `disabled`, not a link) |
| Loading (next page fetching) | no | the table shows `aria-busy` and Skeleton rows; pagination stays usable |

## 6. Colour per state

| Part | Default | Hover | Current | Dark | Figma |
|---|---|---|---|---|---|
| Item fill | none | `bg-muted` | `bg-primary-subtle` | neutral-700 / primary-900 | none / `Primary50` / `Primary50` |
| Item label | `text-secondary` | `text-primary` | `text-link` + `caption-bold` | `text-link` on primary-900 8.44:1 | `Neutrals500` / `Primary` / `Primary` |
| Ellipsis | `text-muted` | | | | `Neutrals500` |
| Previous / Next | Button `ghost` colours | | disabled: `text-neutral-disabled` (Button) | | `Base Black` |
| Compact "Page 3 of 10" | `text-secondary` | | | | `Neutrals700` (= Base Black) |
| Focus ring | `border-focus` | | | | `#D7D3F4` 1.45:1, **fails** |

The current page is told apart by fill, weight and `aria-current`, not colour alone. Contrast: `text-secondary` on white 8.43:1; `text-link` on `bg-primary-subtle` 7.80:1 light.

## 7. Behaviour and accessibility

- Markup: `<nav aria-label="Claims pages"><ol>`; items are links (`<a href>`) or buttons. The current page has `aria-current="page"` and is still a link to itself (or a non-link span; default: span, not focusable).
- Accessible names: page links read "Page 3" (visually "3"), Previous "Previous page", Next "Next page"; the compact icon-only Buttons carry `aria-label` "Previous page" / "Next page".
- Keyboard: Tab through Previous, the page links, Next; Enter activates. No arrow-key roving (it is not a toolbar).
- After a page change: move focus to the top of the updated list (its heading or the table caption) and announce "Page 3 of 10" in the list's `role="status"` region; do not leave focus on a link that now points elsewhere.
- Ellipsis is `aria-hidden`.
- Responsive: `auto` switches to compact below `MISSING: breakpoint-sm`; touch targets stay at least 36 (WCAG 2.5.8 needs 24).

## 8. Content

- "Previous" and "Next", not "Prev"/"«". French "Précédent" / "Suivant"; Kinyarwanda from the translation files (the Previous button must fit a longer word: never a fixed width).
- Compact: "Page 3 of 10".
- Optional summary next to the pagination (Table footer, not this component): "Showing 21–30 of 238 claims".

Examples:
- Claims list: `<Pagination page={3} pageCount={24} getHref={(p) => \`/claims?page=${p}\`} label="Claims pages" />`.
- Contribution history in a card: `size="sm"`, `layout="compact"`.
- Members table: summary "Showing 1–25 of 1,204 members" left, pagination right.

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Previous uses `arrow-right` (Sandra) | → | `arrow-left` (Eric's doc) | wrong direction |
| Current page = Hover variant | | own `current` state | §8 #20 (no Active state) |
| Focused: `#D7D3F4` 3px ring | 1.45:1 | standard focus ring | §8 #21, #36 |
| Item 40x36 (not square), padding 12 | | square at control height 36 / 40, padding `space-8` | size parity (DESIGN); Eric's doc says 40 / 36 |
| Gap 2 | | `space-4` | `space-2` is for hairlines inside dense components only |
| Container frame: double stroke `#E4E7EC` outside, radius 10, gap 20 | | no container; Table footer | radius 10 off scale; edge belongs to the table |
| Mobile frame stroke `#EAECF0` (remote `Gray/200`) | | none | recheck C4, §8 #7 |
| Labels `Neutrals500` | text-muted value | `text-secondary` | page numbers are links, not meta |
| Mobile "Page 1 of 10" `Neutrals700` | | `text-secondary` | |
| No disabled Previous / Next | | added | §8 #20 |
| Buttons carry `Shadow/xs` (remote) | | none | Button decision (DIFF #12) |
| Eric's documentation header and copy reused on the Empty states page | | n/a | documentation slip |

## 10. Open questions

1. **Links or buttons.** Default: links (`getHref`), because member lists should keep the page in the URL. Confirm that product lists can be addressed by `?page=`.

## 11. Renders

- `shots/421-27238@2x.png` Pagination, `shots/421-31120@2x.png` page item states.
- `shots/1366-15964@2x.png` Eric's documentation.
