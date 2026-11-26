# Breadcrumbs: component brief

Wave C3 (navigation). Shows where a page sits in the product's hierarchy and links back up: Claims › CLM-2026-0142 › Attachments. Code names `Breadcrumbs`, `BreadcrumbItem`; file `docs/registry/ui/breadcrumbs.tsx`.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `1393:323` "Breadcrumbs drafts" (a text label) | DRAFT - ERIC `1343:16048` | Labels the frame below; the only breadcrumb work in the file. BREADCRUMBS `20:48` is empty. |
| `1401:2067` Frame 7299 (Options 1–6) | DRAFT - ERIC | The frame the label sits in (the label at x −14352, y 10 is inside its bounds). Six options; only two are breadcrumbs. |
| `1401:2274` Option 4 → `1401:2047` | inside `1401:2067` | **Wins.** Text trail "Home › Registration › Review": 14/20 500 (`Body/Caption Medium`), `CaretRight` 16px separators, gap 24. "Home" in `Primary`, the rest in `Primary300`. |
| `1401:2278` Option 5 → `1401:2280` | inside `1401:2067` | Same trail with a 24px icon before each label (TrayArrowUp, Archive, CheckCircle) and gap 32; the later items in `Primary400`. Source for the optional leading icon only. |
| Options 1, 2, 3, 6 (`1401:2271`, `1401:2272`, `1401:2273`, `1405:352`) | inside `1401:2067` | Progress steppers (numbered circles, lines, "Upload documents / Registration / Review"). Not breadcrumbs; see `spinner-progress.md` open question 1. |

## 2. Anatomy

```
<Breadcrumbs>                nav landmark, aria-label "Breadcrumb"
  └─ ol
      ├─ <BreadcrumbItem href>      link (ancestor)
      ├─ separator                   chevron-right, decorative (CSS / aria-hidden)
      ├─ <BreadcrumbItem href>
      ├─ separator
      └─ <BreadcrumbItem current>   current page, not a link
Collapsed (long trails): first › … (menu button) › parent › current
Compact (mobile): ← parent
```

## 3. Props / variants

| Prop | On | Type | Default | Notes |
|---|---|---|---|---|
| `maxItems` | `Breadcrumbs` | `number` | `4` | More items collapse the middle ones into a "…" Button that opens a menu of the hidden levels (Menu is not in the system yet: gap). |
| `layout` | `Breadcrumbs` | `"auto" \| "full" \| "compact"` | `"auto"` | `auto` shows `compact` (a single back link to the parent) below `MISSING: breakpoint-sm`. |
| `label` | `Breadcrumbs` | `string` | `"Breadcrumb"` | `aria-label`. |
| `href` | `BreadcrumbItem` | `string` | | Ancestors only. |
| `current` | `BreadcrumbItem` | `boolean` | last item | Sets `aria-current="page"` and renders text, not a link. |
| `icon` | `BreadcrumbItem` | `IconName` | none | Optional leading icon (Option 5); in practice only `home` on the first item. |

## 4. Sizes and spacing

| Part | Token | Figma |
|---|---|---|
| Text style | `caption-medium` | 14/20 500 (`Body/Caption Medium`) |
| Separator | `chevron-right`, `icon-16` | `CaretRight` 16 (Phosphor, not Iconsax) |
| Item ↔ separator gap | `space-8` | 24 (Option 4), 32 (Option 5) |
| Leading icon | `icon-16`, gap `space-4` | 24, gap 10 |
| Row wrapping | wraps to a second line; gap between lines `space-4` | single line, fixed 1253 frame |
| Hit area of links | the text box (20) plus `space-4` padding top/bottom = 28; inline links are exempt from WCAG 2.5.8, still kept above 24 | text only |
| Space below the trail (before the page title) | `space-8` | |

## 5. States

| State | Figma | Brief |
|---|---|---|
| Ancestor link default | "Home" in Primary | yes |
| Ancestor link hover | no | added: `text-link-hover` + underline |
| Focus-visible | no | added |
| Current page | unclear (later items paler) | `aria-current="page"`, plain text |
| Collapsed "…" | no | added (Button `ghost` `size="sm"` `iconOnly`, icon `more`) |

## 6. Colour per state

| Part | Token | Light | Dark | Figma |
|---|---|---|---|---|
| Ancestor link | `text-link` | 9.33:1 on white | 7.33:1 on neutral-800 | `Primary` |
| Ancestor hover | `text-link-hover`, underline | | | none |
| Current page | `text-primary` | | | `Primary300` **2.19:1, fails**; Option 5 `Primary400` **3.53:1, fails** |
| Separator | `icon-default` | 5.03:1 | | `CaretRight` fill not read |
| Leading icon | inherits the item's colour | | | |
| Focus ring | `border-focus` | | | none |

The draft fades the levels after "Home", which reads as "disabled" and fails contrast; the brief instead makes every ancestor a link and the current page plain dark text (the common, and APG, convention).

## 7. Behaviour and accessibility

WAI-ARIA APG **Breadcrumb** pattern.

- `<nav aria-label="Breadcrumb"><ol>`; each ancestor is an `<a>`; the last item is the current page with `aria-current="page"` (as text, or as a link to itself; default text).
- Separators are drawn with CSS or an `aria-hidden` icon, so screen readers do not read "chevron".
- Collapsed "…" is a Button (`aria-label` "Show 3 more levels", `aria-haspopup="menu"`, `aria-expanded`).
- Keyboard: Tab through the links; Enter follows.
- Placement: directly above the page title (`heading-3`), never inside a card. Not on top-level pages (the side navigation already says where you are).
- Responsive: `compact` below `MISSING: breakpoint-sm` shows only "← Claims" (link to the parent, `arrow-left` `icon-16`), so the trail never wraps to three lines.
- Long labels: wrap rather than truncate in `full`; in `compact` the parent label may truncate with an ellipsis and the full text in `title`.

## 8. Content

- Each item is the exact title of the page it links to, in sentence case.
- The current item matches the page's `h1`.
- Start at the product's top level, not at "Home" when the side navigation is present ("Claims", not "Home › Claims").
- Record names: use the reference number, not "Details" ("CLM-2026-0142").

Examples:
- Claims › CLM-2026-0142 › Attachments.
- Contributions › 2026 › November declaration.
- Employees › Uwimana Marie Claire › Edit details.

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Later items `Primary300` / `Primary400` | 2.19:1 / 3.53:1 | ancestors `text-link`, current `text-primary` | §8 #35 |
| Phosphor `CaretRight`, `TrayArrowUp`, `Archive`, `CheckCircle` | another icon family | Iconsax `chevron-right`, `home` | §8 #39 |
| Gap 24 / 32 | | `space-8` | with 24–32px gaps the trail reads as separate phrases, not one path; both values are on the grid, so this is a grouping change, not a grid fix |
| Leading icon on every item, 24px | | optional, `home` on the first item only, `icon-16` | icons on every level add noise; 24 is too big beside 14px text |
| Frame 7294 fixed 1253 wide with radius 16 | | hugs, wraps | layout |
| No hover, focus, current state | | added | §8 #20 |
| Steppers in the same "breadcrumbs" frame | | separate component | `spinner-progress.md` |

## 10. Open questions

1. **"Home" as the first item?** Default: no, start at the section (the side navigation is the way home). Keep "Home" for products without a side navigation (public pages)?

## 11. Renders

- `shots/1401-2067@2x.png` Eric's Frame 7299 (Options 1–6; Option 4 and 5 are the breadcrumbs).
