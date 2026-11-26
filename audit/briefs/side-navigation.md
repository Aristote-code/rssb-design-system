# Side navigation: component brief

Wave C3 (navigation). The main navigation of a signed-in product (Ishema, Kwivuza, EjoHeza, the employer portal): product name, the sections of the product, settings. Code names `SideNav`, `SideNavHeader`, `SideNavSection`, `SideNavItem`, `SideNavFooter`, `SideNavToggle`; file `docs/registry/ui/side-nav.tsx`.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `563:7960` NavBar (Size Full `563:7925`, Folded `563:7961`) | DRAFT - DANIEL `68:324` | **Wins.** 272 wide (full) and 80 (folded), padding 24/16, radius 12, white; logo + product name + organisation; search field; "Menu" label; five items with 20px icons (Dashboard, Activities, Declarations, Support, Profile); a count on Activities; Settings at the bottom. The selected item is an `#F9F8FD` rounded rectangle (224x48, radius 8) with indigo icon and label. SIDE NAVIGATION BAR ✅ `20:45` and NAVIGATION `20:20` are empty. |
| `562:14330` Nav Bar | DRAFT - DANIEL | Documentation frame showing both sizes side by side on a `Neutrals50` page. |
| `297:20169` Nav Item | DRAFT - SANDRA `19:16` | Despite the name, a **menu/list row** (24px avatar with an action dot, name, email, bottom divider), built from the dropdown item `295:14015`. Not a navigation link; it informs the account menu under `UserChip` (`avatar.md`), not this component. |
| `2156:7323` Side_Menu - Officer | DRAFT - IRENE `1375:13826` (audit §6.6) | A second side menu frame, possibly detached; not read. |

## 2. Anatomy

```
<SideNav>                               nav landmark, aria-label "Main"
  ├─ <SideNavHeader>                    logo + product name + organisation
  ├─ (search)?                          Input from the form-controls briefs
  ├─ <SideNavSection label="Menu">      heading + list
  │    └─ <SideNavItem href icon count? current?>   link
  ├─ <SideNavFooter>                    Settings item, UserChip (optional)
  └─ <SideNavToggle>                    icon-only Button, collapses / expands
```

## 3. Props / variants

| Prop | On | Type | Default | Notes |
|---|---|---|---|---|
| `collapsed` / `defaultCollapsed` / `onCollapsedChange` | `SideNav` | `boolean` | `false` | Figma Size Full → `collapsed={false}`, Folded → `collapsed`. Persist the choice per user. |
| `mode` | `SideNav` | `"auto" \| "rail" \| "drawer"` | `"auto"` | `auto`: full at ≥ `MISSING: breakpoint-lg`, folded rail between `MISSING: breakpoint-md` and lg, off-canvas drawer below md. |
| `href` | `SideNavItem` | `string` | required | Items are links. |
| `icon` | `SideNavItem` | `IconName` | required | Shown in both sizes. |
| `current` | `SideNavItem` | `boolean` | from the router | Sets `aria-current="page"`. |
| `count` | `SideNavItem` | `number` | none | Small Badge after the label (folded: a dot on the icon plus the number in the name). |
| `countLabel` | `SideNavItem` | `string` | `"new"` | Read after the count: "Activities, 2 new". |
| `label` | `SideNavSection` | `string` | none | Visible section heading ("Menu"); hidden in folded mode but kept for screen readers. |

## 4. Sizes and spacing

| Part | Token | Figma |
|---|---|---|
| Width, full | `MISSING: sidenav-width` = 272 | 272 |
| Width, folded | `MISSING: sidenav-collapsed-width` = 80 | 80 |
| Panel padding | `space-24` top/bottom, `space-16` sides | 24 / 16 |
| Section gap | `space-16` | 16 (full), 44 (folded) |
| Panel radius | `radius-lg` (when the layout floats it; flush to the edge: none) | 12 |
| Item height (min) | 48 = `space-12` + 24 line + `space-12` | 48 rectangle |
| Item padding x | `space-16` (full), centred (folded: 48 square) | rectangle 224 / 56 wide, content at 16 |
| Icon to label | `space-12` | 12 |
| Item gap | `space-4` | items placed absolutely, about 4 apart |
| Item radius | `radius-md` | 8 |
| Icon | `icon-20` | 20 |
| Label style | `content-regular` | 12/14 400 (`Mobile/Body/Caption Regular`) |
| Section label style | `caption-bold` | 14/16 700 (`Mobile/Body/Content Bold`) |
| Product name | `content-bold`; organisation `caption-regular` | 16/20.83 700, 10/14 400 |
| Logo | the RSSB logo asset, 40 tall (`MISSING: logo-height`) | 41x37 |
| Count | Badge `variant="error"` `size="sm"` | 22x20 pill, 10/16 700, `Error100` / `Error700` |
| Toggle | Button `ghost` `iconOnly` `size="sm"`, icon `menu` | none in Figma |

## 5. States

| State | Figma | Brief |
|---|---|---|
| Item default | yes | yes |
| Item hover | no | added |
| Item current (selected) | yes ("Activities") | yes, `aria-current="page"` |
| Item focus-visible | no | added |
| Item pressed | no | not needed (navigation) |
| Panel full / folded | yes | yes |
| Drawer open / closed (mobile) | no | added |

## 6. Colour per state

| Part | Default | Hover | Current | Dark | Figma |
|---|---|---|---|---|---|
| Panel fill | `bg-surface` | | | neutral-800 | white |
| Panel edge | `border-default` (right edge, or all sides when floating) | | | | none (white on a `Neutrals50` page) |
| Item fill | none | `bg-subtle` | `bg-primary-subtle` | neutral-800 / primary-900 | none / none / `#F9F8FD` (`Primary10`) |
| Item label | `text-secondary` | `text-primary` | `text-link` (7.80:1 light, 8.44:1 dark) | | `Neutrals500` / – / `Primary` |
| Item icon | `icon-default` | `icon-strong` | `text-link` colour (README §6.3) | | `Neutrals500` / – / `Primary` |
| Section label | `text-muted` | | | | `#141C24` |
| Settings | same as items | | | | `Neutrals400` **2.61:1, fails** |
| Product name / organisation | `text-primary` / `text-secondary` | | | | `#000000` |
| Count | Badge `error`: `bg-error-subtle` + `text-error` (5.68:1) | | | | `Error100` / `Error700` **4.48:1, fails** |
| Focus ring | `border-focus` (inset by `focus-ring-offset` so the panel edge does not clip it) | | | | none |

Current vs hover: different fills (`bg-primary-subtle` vs `bg-subtle`), the label colour and `aria-current`; Figma's current fill (`Primary10`) was almost the same as a hover would be.

## 7. Behaviour and accessibility

WAI-ARIA landmark: `<nav aria-label="Main">` (APG **Navigation** landmark; the disclosure navigation pattern if sections ever nest).

- Items are links in a list (`<ul>`/`<li>`), the current one with `aria-current="page"`. Tab moves through them; no arrow-key roving (it is not a menu).
- Count: part of the link's accessible name: "Activities, 2 new" (visible badge `aria-hidden`, text in a visually hidden span).
- **Folded rail**: labels are visually hidden but stay as the links' accessible names; on hover and focus each icon shows a tooltip with the label (Tooltip is not in the system: gap). The section label stays for screen readers.
- **Toggle**: a Button with `aria-expanded` (true when full) and `aria-controls` → the nav, `aria-label` "Collapse menu" / "Expand menu". Focus stays on the toggle after it changes.
- **Drawer** (below md): opened by a `menu` icon Button in the top bar (`aria-expanded`, `aria-controls`); it behaves like a modal dialog (`modal.md`): scrim, focus trap, Escape and scrim click close, focus returns to the menu button; following a link closes it.
- Skip link: the page provides "Skip to main content" before the nav.
- Motion: width change and drawer slide use `duration-fast` + `ease-standard`; off under reduced motion (instant).
- Long labels (Kinyarwanda, French) wrap to two lines inside the item; the item grows; never truncated in full mode.

## 8. Content

- Item labels: one or two nouns, sentence case, the same words as the page titles they open: "Dashboard", "Claims", "Contributions", "Dependants", "Payments".
- No verbs (those are Buttons) and no product jargon ("Declarations" only if members use the word).
- Count only for things that need action ("2 new"), never totals.

Examples:
- Member (Medical insurance): Dashboard · Claims (count 1) · Dependants · Payments · Support; footer: Settings, UserChip.
- Employer portal: Dashboard · Declarations · Contributions · Employees · Payments; header product "Imisanzu", organisation "Bralirwa Ltd".
- Health facility (Ishema): Dashboard · Vouchers · Claims · Reports.

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Items are loose rectangles + text + icons, not auto layout | | `SideNavItem` component | construction; hover/focus impossible to add per item |
| Labels 12/14 (mobile ramp) | | `content-regular` 16/24 | no mobile ramp (PROPOSALS §4); 12px is small for a primary navigation |
| Current fill `Primary10` `#F9F8FD` | | `bg-primary-subtle` | §8 #8 drops Primary10; must differ from hover |
| Settings `Neutrals400` | 2.61:1 | `text-secondary` | 8.1 #21 |
| Count `Error100` / `Error700` | 4.48:1 | Badge `error` (`bg-error-subtle` / `text-error`, 5.68:1) | §8 #35 |
| Count is a `_Button base` frame copy | | Badge | §8 #16 hidden structures |
| Search field `Primary00` fill, `Primary10` stroke, 12/14 placeholder `Neutrals300` (1.52:1) | | Input (form-controls brief) | 8.1 #36; placeholder contrast |
| `#000000` product name, `#141C24` section label | | `text-primary`, `text-muted` | §8 #1 |
| Product name 16/20.83 Auto | | `content-bold` | X3 |
| Folded section gap 44 | | `space-16` (same as full) | §8 #11 |
| Radius bound to `Spacing/s` (`563:7973`) | | `radius-md` | §8 #12 |
| Logo navy/gold hard-coded | | logo asset; `brand-navy` for the logo only | §8 #40; DESIGN |
| Icons: Category, Globe, Send, Message, Profile, Settings (vuesax linear) | | `category`, `global`, `directbox-send`, `messages-3`, `profile`, `setting-2` | Iconsax names |
| No hover, focus, collapse control | | added | §8 #19 |

## 10. Open questions

1. **Floating panel or full-height edge?** Daniel's panel floats (radius 12, margin from the page edge, on a grey page). Default here: follow it (radius `radius-lg` + `border-default`), since the page colour decides most of the look. Confirm, or switch to a flush full-height panel with only a right edge.
2. **Search in the nav.** Daniel puts a search field in the nav. Keep it (default: yes, optional slot) or move global search to the top bar?

## 11. Renders

- `shots/563-7960@2x.png` NavBar (full and folded).
- `shots/562-14330@2x.png` Nav Bar documentation frame.
- `shots/297-20169@2x.png` Sandra's "Nav Item" (a menu row).
