# Brief: Dropdown menu and menu item

A list of actions that opens from a button: row actions in a table ("View statement", "Download receipt", "Remove dependant"), the account menu ("Profile", "Sign out"). It is not a form value picker: that is [select.md](select.md), which reuses the same item look. Shared rules: [README-forms.md](README-forms.md).

## 1. Sources

| Node | What | Role |
|---|---|---|
| `375:2961` "Input dropdown/menu item" (DROPDOWNS `20:19`), published | 6 variants: Default `375:2962`, Hover `375:2970`, Focus `375:2978`, Disabled `375:2987`, `Type=With Divider` `375:2995`, `Type=Highlighted` `375:3003` | **Wins** (canonical) |
| Text `375:2967` "Olivia Kamanzi" 16/24 500 `Gray/700` (remote style); supporting `375:2969` 14/24 500; hidden `Tick` `375:2986` 15x15; hidden `Profile` `375:2963`, `Base Avatar` `375:2964` | Parts | anatomy |
| `301:54877` "Input dropdown menu" (DRAFT - SANDRA), nested hidden in every Input variant as `374:4387` | The menu container: 320x272, padding 4/2, radius 10, border Neutrals200, 6 rows of Sandra's item `295:14016` | container values (no canonical container exists) |
| `295:14015` (DRAFT - SANDRA) | Draft duplicate of the item; adds `With CheckBox` | Loses (recheck: all 6 variants differ) |
| `375:3011` `_Scroll bar` (unpublished, `_` prefix) and copy `295:14037` | Thumb 8 wide, Neutrals200, radius 8 | **Note only**: not built (see §9) |

**What `Type=Highlighted` is.** The render ([../shots-2/375-2961@2x.png](../shots-2/375-2961@2x.png)) and the values settle it: label "Sign Up" in `Error/Error` `#F20D0D`, fill `Error/Error50` `#FCF1F1`, a top border (individual stroke top 1, `375:3003`), 72 tall. It is a **destructive / separated action at the end of a menu**, not a selected row. recheck D1 ("acts as" selected, from audit §6.3) is corrected here. `Type=With Divider` (`375:2995`) is an ordinary item with a bottom border (stroke bottom 1): a separator.

## 2. Anatomy

```
<DropdownMenu>
  <DropdownMenuTrigger asChild><Button …/></DropdownMenuTrigger>
  <DropdownMenuContent>                       bg-raised, shadow-float, border, radius
    <DropdownMenuLabel>Statement</DropdownMenuLabel>         optional group heading
    <DropdownMenuItem leadingIcon="document-download">Download statement</DropdownMenuItem>
    <DropdownMenuItem description="PDF, last 12 months">Print statement</DropdownMenuItem>
    <DropdownMenuSeparator/>
    <DropdownMenuItem variant="destructive" leadingIcon="trash">Remove dependant</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

Item parts: `leadingIcon` (optional) · label · `description` (optional second line) · trailing slot (a `tick-circle` for a checked item, or a keyboard hint; none by default).

## 3. Props / variants

| Component | Prop | Values | Default |
|---|---|---|---|
| `DropdownMenu` | `open`, `defaultOpen`, `onOpenChange` | | uncontrolled |
| `DropdownMenuTrigger` | `asChild` | always wraps an RSSB `Button` (any variant, iconOnly allowed with `aria-label`) | |
| `DropdownMenuContent` | `align` | `"start" \| "end"` | `"start"` |
| | `side` | `"bottom" \| "top"` (flips automatically when no room) | `"bottom"` |
| `DropdownMenuItem` | `variant` | `"default" \| "destructive"` | `"default"` |
| | `leadingIcon` | `IconName` | – |
| | `description` | `string` | – |
| | `disabled` | `boolean` | `false` |
| | `onSelect` | `(event) => void` | – |
| | `asChild` | wraps a link for navigation items | `false` |
| `DropdownMenuCheckboxItem` | `checked`, `onCheckedChange` | for a menu that toggles settings ("Show paid contributions") | – |
| `DropdownMenuSeparator`, `DropdownMenuLabel` | – | | |

No `size` prop: menu items have one size (below). The trigger Button takes the size of its row.

## 4. Sizes

| Property | Token | Figma |
|---|---|---|
| Item min height | `control-md-height` 40 **(proposed)**; grows when the label wraps or has a description | 44 (Default), 72 (Highlighted) |
| Item padding x | `space-12` | 14 |
| Item padding y | `space-8` (keeps a wrapped item's lines off the edges; a one-line item is 24 + 16 = 40) | 10 |
| Icon to label gap | `space-8` | 24 (`Spacing/m`) |
| Label to description | `space-2` | 2 (`Spacing/xxs`) |
| Icon | `icon-20` | 16 (Profile), 15 (Tick), 24 (avatar) |
| Label | `content-accent` 16/24 500 | 16/24 500, no style |
| Description | `caption-regular` 14/20 | 14/24 500 |
| Group label | `caption-bold` 14/20, `text-muted`, padding as an item | none |
| Content padding | `space-4` all sides | 4 / 2 (`Spacing/xs`, `Spacing/xxs`) |
| Content radius | `radius-md` 8 | 10 |
| Content border | `border-width` in `border-default` | 1 inside, Neutrals200 |
| Content min width | the trigger's width, at least `menu-min-width` 192 **(proposed)** so an icon-only trigger's menu is not a sliver | 320 (in the Input) / 137 (items) |
| Content max width | `menu-max-width` 320 **(proposed**, Figma's menu width `301:54877`); long labels wrap | – |
| Content max height | `menu-max-height` 288 **(proposed)**, then scrolls | 272 |
| Item radius | `radius-sm` 4 (the highlight sits inside the content padding) | 0 |
| Separator | 1px `border-default`, margin `space-4` top and bottom, full width | the row's own bottom border (`375:2995`) |
| Offset from trigger | `space-4` | – |
| Shadow | `shadow-float` | none on items |

## 5. States

| State | Figma | Code |
|---|---|---|
| Default | `375:2962` | yes |
| Hover | `375:2970` | merged with keyboard highlight: one "highlighted" look for pointer hover and arrow-key focus (`data-highlighted`) |
| Focus | `375:2978` (indigo label, no fill) | becomes the same highlighted look; the menu has no separate outline per item (DOM focus moves to the item, the fill is its focus indicator; see §7) |
| Pressed | none | no extra look (selection closes the menu at once) |
| Checked (checkbox item) | hidden `Tick` `375:2986` | trailing `tick-circle`, `aria-checked` |
| Disabled | `375:2987` (Default type only) | yes, every variant |
| Destructive | `Type=Highlighted` `375:3003` | `variant="destructive"`, normal height, separated by a `DropdownMenuSeparator` |
| With divider | `Type=With Divider` `375:2995` | `DropdownMenuSeparator` (a separate element, not an item type) |

## 6. Colour per state

| State | Fill | Label | Description | Icon |
|---|---|---|---|---|
| Default | none (shows `bg-raised`) | `text-primary` | `text-muted` | `icon-default` |
| Highlighted (hover, arrow keys) | `bg-primary-subtle` | `text-link` | `text-link` | `text-link` (inherits) |
| Disabled | none | `text-neutral-disabled` | `text-neutral-disabled` | `text-neutral-disabled` |
| Destructive | none | `text-error` | `text-muted` | `text-error` |
| Destructive highlighted | `bg-error-subtle` | `text-error` | `text-error` | `text-error` |
| Content | `bg-raised` + `shadow-float`, border `border-default` | | | |
| Group label | | `text-muted` | | |

Light / dark, lowest pair:

| Pair | Light | Dark | Target | Result |
|---|---|---|---|---|
| `text-primary` on `bg-raised` | 18.19 | neutral-50 on neutral-700 11.97 | 4.5 | pass |
| `text-muted` on `bg-raised` | 5.03 | 4.81 | 4.5 | pass |
| `text-link` on `bg-primary-subtle` | 7.80 | 8.44 | 4.5 | pass |
| `text-error` on `bg-raised` | 6.28 | error-300 on neutral-700 5.26 | 4.5 | pass |
| `text-error` on `bg-error-subtle` | 5.68 | 6.74 | 4.5 | pass |
| `text-neutral-disabled` on `bg-raised` | 5.03 | disabled-grey on neutral-700 3.46 | 3 | pass |

`text-muted` is not used on `bg-primary-subtle` (not a checked pair, DESIGN.md), so the description turns `text-link` when highlighted (Figma: Primary500 `375:2977`, 6.24:1).

Figma pairs replaced: label `Gray/700 #344054` remote style (10.46:1, passes) → `text-primary`; disabled label Neutrals300 `#CED2DA` 1.52:1 and description Neutrals200 1.24:1 (`375:2992`, `375:2994`) → `text-neutral-disabled`; Highlighted label `#F20D0D` on `#FCF1F1` **3.92:1 (fails)** → `text-error` 5.68.

## 7. Behaviour and accessibility

- Pattern: WAI-ARIA APG **Menu Button** (button with `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`) opening a **Menu** (`role="menu"`, items `role="menuitem"`, `menuitemcheckbox`). Build on Radix Dropdown Menu (the system already depends on Radix Slot).
- Keyboard: Enter, Space or ArrowDown on the trigger opens and focuses the first item; ArrowUp opens on the last. In the menu: ArrowDown / ArrowUp move (wrap), Home / End, type a letter to jump, Enter / Space activate and close, Escape closes and returns focus to the trigger, Tab closes and moves on. Disabled items are skipped by arrows but announced (`aria-disabled`).
- Focus indicator: the highlighted fill `bg-primary-subtle` against `bg-raised` is 1.20:1 (light), too weak alone, so the highlighted item also gets the focus outline inside its edge (`focus-ring-width` in `border-focus`, offset `-focus-ring-width`) when highlighted by keyboard. Pointer hover shows the fill only.
- A menu is for actions. Navigation items use `asChild` with a link. Never put form fields inside a menu.
- Destructive items open a confirmation dialog; they never act on one click (Button rule 3).
- Labels wrap onto two lines rather than truncate; the content grows to `menu-max-height`, then scrolls with the native scroll bar.
- Touch: items are at least 40 tall.

## 8. Content

- Items start with a verb, sentence case, no full stop: "Download statement", "Edit dependant", "Sign out".
- One destructive item at most, last, after a separator.
- Group labels are nouns: "Account", "Statement".

| Menu | Items |
|---|---|
| Contribution row (table, `Button variant="ghost" size="sm" iconOnly aria-label="Actions for November 2026 contribution"` with `more`) | View receipt · Download receipt (PDF) · — · Report a problem |
| Dependant row | Edit dependant · View cover · — · Remove dependant (destructive) |
| Account menu | Profile · Change language · — · Sign out |

## 9. Figma differences

| # | What | Figma | Code | Reason |
|---|---|---|---|---|
| 1 | Highlighted type | 72 tall, red label on Error50, top border | `variant="destructive"` at normal height + separator element | recheck D1 (row rhythm); the red label failed 4.5 (3.92) |
| 2 | With Divider | an item type with a bottom border | `DropdownMenuSeparator` | divider is structure, not an item property |
| 3 | Hover / Focus | Hover = P50 fill + indigo label; Focus = indigo label only | one highlighted look + keyboard outline | APG: one active item; Figma's Focus alone had no fill and no ring |
| 4 | Height and padding | 44, 10/14, gap 24 | 40 min, `space-8` / `space-12`, gap `space-8` | size parity; 4px grid (recheck D5) |
| 5 | Width | fixed 137, hidden description 142 overflows (recheck D3) | fills the content, content min = trigger width | recheck D3 |
| 6 | Structure | Default uses a different wrapper than other states (recheck D2) | one structure | recheck D2 |
| 7 | Icons | `Tick` bulk 15x15, `Profile` bulk 16, avatar 24, online dot 4.5 (recheck D4) | `icon-20` linear; avatars are composition, not an item prop | recheck D4, audit §8 #39 |
| 8 | `Supporting text` variant with one value (recheck D6) | dropped; `description` prop | recheck D6 |
| 9 | Disabled | Neutrals300 label 1.52:1 | `text-neutral-disabled` | contrast |
| 10 | Label colour | `Gray/700` remote style | `text-primary` | recheck C4 (remote styles) |
| 11 | Container | Sandra's `301:54877` radius 10, padding 4/2, no shadow, nested in the Input | `bg-raised` + `shadow-float`, `radius-md`, `space-4`, its own component | DESIGN.md elevation table; recheck C8 |
| 12 | Checkbox rows | first row shows a checkbox, rows 2–6 hide it: 40px misalignment (recheck I5) | `DropdownMenuCheckboxItem` puts the tick in the trailing slot on every row | recheck I5, Part 3 #13 |
| 13 | Scroll bar | custom `_Scroll bar` `375:3011`, thumb Neutrals200 1.24:1 (8.1 #45), 58/116/174 off-grid | native scroll bar, `scrollbar-color: var(--rssb-border-strong) transparent` (5.03:1) where the browser supports it | contrast; a custom scroll bar is not keyboard- or screen-reader-operable |
| 14 | Dark | none | as §6 | D2 |

## 10. Open questions

1. **Destructive item in a menu.** Figma shows "Sign Up" as the red item, which is not destructive. Should sign out also be red (some products do), or only actions that delete data (this brief's rule)?

## 11. Renders

- Menu item set: [../shots-2/375-2961@2x.png](../shots-2/375-2961@2x.png)
- Scroll bar: [shots/375-3011@2x.png](shots/375-3011@2x.png)
