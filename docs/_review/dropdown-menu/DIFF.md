# Dropdown menu: intentional differences from Figma (internal)

Figma: `375:2961` menu item set (canonical), container from `301:54877` (draft). Comparison: `figma-vs-code.png`. Decisions: `audit/benchmarks/DECISIONS-forms.md` D-M1–D-M6.

| # | What | Figma | Code | Why |
|---|---|---|---|---|
| 1 | `Type=Highlighted` | 72 tall, `#F20D0D` on Error50, top border, labelled "Sign Up" | `variant="destructive"`: normal height, `text-error`, after a `DropdownMenuSeparator`, only for deleting actions | D-M2; Figma pair 3.92:1 fails, `text-error` on `bg-error-subtle` 5.68 |
| 2 | `Type=With Divider` | item with a bottom stroke | separate `DropdownMenuSeparator` (role=separator) | structure, not an item type |
| 3 | Hover vs Focus | Hover = tint + indigo; Focus = indigo label, no fill, no ring | one highlighted look (`bg-primary-subtle` + `text-link`); keyboard adds an inset 2px `border-focus` ring | APG one active item; tint alone 1.20:1 |
| 4 | Item height / padding | 44, 10/14, gap 24 | min 40 (48 under `pointer: coarse`), `space-8`/`space-12` (`space-12`/`space-12` on touch), gap `space-8` | D-M1, size parity, 4px grid |
| 5 | Width | fixed 137 | content: max(trigger, `menu-min-width` 192) to `menu-max-width` 320, labels wrap | translations, icon-only triggers |
| 6 | Disabled | Neutrals300 1.52:1 | `text-neutral-disabled` (5.03 light, 3.46 dark on `bg-raised`) | contrast |
| 7 | Label colour | Gray/700 remote style | `text-primary` | semantic token |
| 8 | Icons | bulk 15/16, avatar 24 | Iconsax linear `icon-20`, all-or-none per menu (dev warning) | D-M3 |
| 9 | Container | radius 10, padding 4/2, no shadow | `bg-raised`, `shadow-float`, `border-default`, `radius-md`, `space-4`, `z-popover` | DESIGN.md elevation |
| 10 | Checked rows | checkbox on row 1 only | trailing `tick-circle` on checkbox and radio items | alignment |
| 11 | Scroll bar | custom `_Scroll bar` 1.24:1 | native, `scrollbar-color: border-strong` | contrast, operability |
| 12 | Added | – | `description`, `trailingText`, link items (`asChild`), radio group (language), group labels naming groups | benchmark (Copilot, Primer), account menu |
| 13 | Dark theme | none | from semantic tokens | – |
| 14 | Account menu height | – | `menu-max-height` 288 caps the menu; the documented account menu is Profile and settings, Language (label + 3 radio items), Sign out, so it fits (264) with Sign out in view | With separate Profile and Settings items the menu is 295 and scrolls: flagged to the design owner (raise `menu-max-height` or keep account menus short) |
| 15 | Radio items | none in Figma or the benchmark | `DropdownMenuRadioGroup` / `DropdownMenuRadioItem` for the language (applies at once), trailing `tick-circle`, `lang` per item | Decision of this build: a mutually exclusive setting that applies at once is a menuitemradio (APG); never a form value (D-M4) |
| 16 | Tab key | – | Tab / Shift+Tab close the menu and move to the control after / before the trigger | APG menu button; Radix alone keeps Tab inside the menu |
