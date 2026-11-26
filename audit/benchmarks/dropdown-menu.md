# Dropdown menu: UX benchmark

Wave C1. Brief: `audit/briefs/dropdown-menu.md` (menu item `375:2961`, container from Sandra's `301:54877`); shared rules `audit/briefs/README-forms.md`; cross-cutting decisions in [README-benchmarks-forms.md](README-benchmarks-forms.md). Stacking (`z-popover`) follows `DECISIONS-overlay-nav.md` D-X1.

Method: Mobbin standard search (element "Dropdown Menu", Finance, web), every screen opened with `mobbin_get_screen_detail`; nothing saved to the account. DS pages read on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Gusto, web (People table) | [screen](https://mobbin.com/screens/09924485-6a0c-4f11-aa9c-a7dcc769b1b7) | Row-action menu from a vertical "⋮" in the Actions column: "View onboarding timeline", "Update onboarding", "Send reminder", then **"Remove Sam" in red with a red ×**, last. Every item has a leading line icon; white panel with a soft shadow, no visible border. |
| 2 | Coinbase, web (account) | [screen](https://mobbin.com/screens/0903590a-e2ef-4479-af21-bd5cb3bc3351) | Avatar menu: profile block (avatar, name, email, "Manage your profile" button), a divider, then **"Sign Out" in red**. |
| 3 | Wise, web (account) | [screen](https://mobbin.com/screens/1ebf2bbb-15c9-47ab-8b08-942282133a00) | Avatar + name trigger with a chevron that flips up when open; panel with name and membership number, then "Your details", "Settings", "Help centre", **"Log out" in the same neutral colour** as the others, a divider, then "Open a business account". All items have leading icons. Rounded panel, large shadow. |
| 4 | Midday, web (transactions) | [screen](https://mobbin.com/screens/11a588ca-d160-4536-9ebd-8825453a515e) | "+" icon button opens "Connect account", "Import/backfill", "Create transaction", each with a leading icon; the menu is right-aligned to the trigger; rows of the table behind have "…" row menus. |
| 5 | QuickBooks, web (bank transactions) | [screen](https://mobbin.com/screens/39235868-6e4f-45b6-b027-0f3fbd887022) | Split button "Requests ▾" opens a small menu ("Copy link", "Settings") with green leading icons, aligned to the trigger's start, the panel as wide as the button group. |
| 6 | Copilot, web (accounts) | [screen](https://mobbin.com/screens/3e0cd7f9-e50a-466d-9c8f-88296d5d9a7f) | "+" opens a menu of account types, each item with a coloured icon disc, a title and a **description line** ("Credit cards, checking, savings"). |
| 7 | Quicken, web (add account) | [screen](https://mobbin.com/screens/178617ec-afdb-4062-866e-fbff305f278a) | Cascading menu: category items with a trailing chevron open a second panel; highlighted item has a light indigo tint. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| WAI-ARIA APG Menu Button | https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ | Enter / Space / Down Arrow open and focus the first item; Up Arrow opens on the last; focus moves into the menu; in-menu keys defined by the Menu pattern (arrows, Home/End, type-ahead, Escape returns focus to the button). |
| Carbon Dropdown vs Select | https://carbondesignsystem.com/components/select/usage/ | "Dropdown options are used for taking an action, filtering, or sorting"; a value picker in a form is a Select. |
| GOV.UK Select (research) | https://design-system.service.gov.uk/components/select/ | People struggle to tell focused from selected items in lists and to discover scrolling: supports a short menu with one clear highlight. |
| Primer ActionMenu / ActionList *(not re-fetched)* | https://primer.style/product/components/action-menu/ | A `danger` item variant for destructive actions, placed last, after a divider; leading visuals optional but consistent. |
| Material 3 Menus *(not re-fetched)* | https://m3.material.io/components/menus/specs | 48dp list item height (touch target); dividers between groups; no red items. |
| Apple HIG *(not re-fetched)* | https://developer.apple.com/design/human-interface-guidelines/menus | Destructive menu items shown in red; 44pt targets. |

## 2. Pattern comparison

| Choice | Gusto | Coinbase | Wise | Midday | QuickBooks | Copilot | Quicken | Primer | Material 3 | Brief |
|---|---|---|---|---|---|---|---|---|---|---|
| Trigger | ⋮ icon in row | avatar | avatar + name + chevron | + icon | split button ▾ | + icon | field | any button | any | RSSB Button (`asChild`) |
| Leading icons | all items | none | all items | all items | all items | all (discs) | categories | optional | optional | optional |
| Description line | no | no | no | no | no | yes | no | yes | supporting text | `description` |
| Destructive item | red text + red ×, last | sign out red, after divider | log out neutral | – | – | – | – | `danger`, last | none red | `variant="destructive"`, after separator |
| Object in the label | "Remove **Sam**" | – | – | – | – | – | – | – | – | "Remove dependant" |
| Divider | none | yes | yes | no | no | no | no | yes | yes | `DropdownMenuSeparator` |
| Highlight | – | – | – | – | – | – | light indigo tint | grey fill | state layer | `bg-primary-subtle` + `text-link` |
| Alignment | end (right edge) | end | end | end | start | end | start | start/end | start | `align` start/end |
| Item height (approx.) | ~50px | ~60px | ~64px | ~40px | ~50px | ~74px (2 lines) | ~50px | 32–40px | 48dp | 40 min |

## 3. Recommendation

The brief's menu matches the APG Menu Button pattern and the products. Refinements:

1. **Red only for actions that delete or lose data, and name the object.** Gusto's "Remove Sam" (red, last, explicit object) is the model; Primer's `danger` item and Apple's destructive items agree. Sign out is not destructive: Wise shows it neutral, Coinbase red. RSSB members with low digital confidence read red as "danger / something went wrong"; a red Sign out on every page dilutes the one place red must mean "this deletes something". Decision: Sign out is a default item, last, after a separator.
2. **Touch targets**: item min height 40 for pointer input, **48 under `(pointer: coarse)`** (`control-lg-height`): Material 48dp, Apple 44pt; the inspected web menus already sit at 50–64px rows. The brief's 40 everywhere is tight on a phone.
3. **Icons all or none within a menu** so labels line up (Gusto, Wise, Midday, QuickBooks: all; Coinbase: none). Mixed icons misalign labels by `icon-20` + `space-8`.
4. **Descriptions** for menus where the choice needs explaining (Copilot): keep `description`.
5. **Highlight**: keep the brief's `bg-primary-subtle` + `text-link` (Quicken uses the same tint) plus the inner focus outline for keyboard highlight (the tint alone is 1.20:1).
6. **A menu is for actions only** (Carbon). Never use DropdownMenu to pick a form value (that is Select) or to navigate the whole app (SideNav).
7. **No cascading sub-menus in v1** (Quicken's cascade overlaps its dialog and is hard on touch and keyboard); group with labels instead.
8. **Alignment**: `align="end"` for row menus and avatar menus at the right edge (Gusto, Coinbase, Wise, Midday), `start` for menus under a left-aligned button (QuickBooks). Keep the brief's `align` prop; make `end` the documented choice for table row menus.

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| Menu Button + Menu (APG), Radix Dropdown Menu | brief §7 | APG | **Keep** |
| `Type=Highlighted` = destructive end item, 72 tall, red on Error50 | `375:3003` | normal height, red text, after divider (Primer, Gusto) | **Keep** brief's change (`variant="destructive"`, normal height) |
| Destructive item for data-deleting actions only (brief's rule) | brief §10 Q1 | Primer `danger`; Wise neutral log out | **Keep**; Sign out neutral |
| Destructive label names the object | brief §8 ("Remove dependant") | Gusto "Remove Sam" | **Keep**; prefer the object's name when short ("Remove Uwase") |
| Item min height 40 | `375:2962` 44 | Material 48dp, Apple 44pt; products 50–64 | **Change**: 40 pointer, 48 coarse pointer |
| Hover = arrow-key highlight, one look | `375:2970`, `375:2978` | APG one active item | **Keep** |
| Highlight `bg-primary-subtle` + `text-link` + keyboard inner outline | brief §6–7 | Quicken tint | **Keep** |
| `With Divider` → `DropdownMenuSeparator` | `375:2995` | Coinbase, Wise, Primer | **Keep** |
| Leading icon optional per item | brief §3 | all or none per menu | **Change**: rule "all items or none" (spec rule, not a prop) |
| `description` second line | `375:2969` | Copilot, Primer, Material supporting text | **Keep** |
| `DropdownMenuCheckboxItem` with trailing `tick-circle` | `375:2986` | Primer, Radix | **Keep** |
| Content min width = trigger, ≥ 192; max 320; max height 288 | brief §4 | – | **Keep** |
| Native scroll bar | `375:3011` custom 1.24:1 | – | **Keep** brief |
| Avatars inside items dropped | `375:2964` | profile header is composition (Coinbase, Wise) | **Keep** (a header block may be composed above the items) |
| Sub-menus | none | avoid for touch | **Keep** none |

## 5. Open questions answered

1. **Destructive item in a menu: is sign out red?** No. Red (`variant="destructive"`) only for actions that delete or remove data (remove a dependant, cancel a payment instruction), always last, after a separator, and they open a confirmation (Button rule 3). Sign out is a default item, last in the account menu, after a separator. Evidence: Primer `danger` for destructive only *(n.r.)*; Wise neutral "Log out"; Gusto red only for "Remove Sam"; Coinbase's red "Sign Out" is the counter-example. Reason for RSSB: keep red meaning "this deletes something" for members who read colour as warning.

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Token (keep proposal) | `control-md-height` 40 | item min height (fine pointer) |
| Token use | `control-lg-height` 48 | item min height under `(pointer: coarse)` |
| Token (keep proposals) | `menu-min-width` 192, `menu-max-width` 320, `menu-max-height` 288 | DropdownMenu only (not Select) |
| Token usage (keep) | `bg-primary-subtle`, `text-link` | highlighted menu item |
| Spec rules | icons all-or-none; destructive = data loss only, named object, last, after separator, opens a confirmation; sign out neutral; no sub-menus; `align="end"` for row and avatar menus | add to `specs/dropdown-menu.md` |
