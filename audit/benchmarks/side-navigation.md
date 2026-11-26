# Side navigation: UX benchmark

Wave C3. Brief: `audit/briefs/side-navigation.md` (Daniel `563:7960`, `562:14330`); shared rules: `audit/briefs/README-display-overlay.md` (§2 drawer layer, §5.2 counts, §5.5 breakpoints, §6.2 widths, §7 Q14).

Method: Mobbin standard search only, every screen opened with `mobbin_get_screen_detail` before being described; nothing saved to the account. Several screens inspected for other components also show a side navigation; they are listed here as well. Design-system facts were read from the linked pages; Material 3 and Apple HIG pages did not render and are not used as evidence.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Kraken, web (exchange) | [screen](https://mobbin.com/screens/6c0cd603-732a-43d1-a6e7-22351b72fbf1) | **Floating panel**: a rounded white card inset from the window edge on a light grey page; logo, icon + label items, current item in brand colour (text + icon, no fill); "Collapse" and "Help" at the bottom. Search in the top bar. |
| 2 | Coinbase, web | [screen](https://mobbin.com/screens/1499ce26-aa86-4cf6-9dca-1c663d2fcff6) | Flush full-height panel with a right divider; large icons + labels; current item a rounded **tinted pill** with brand icon and text; no section labels; search in the top bar. |
| 3 | Mercury, web (banking) | [screen](https://mobbin.com/screens/ee50b360-f122-40cf-8e96-61567d032bc0) | Flush panel: organisation switcher at the top, current item **grey fill**, expandable groups (Payments, Accounts), a "Workflows" section label; search in the top bar. |
| 4 | Stripe, web (payments) | [screen](https://mobbin.com/screens/90e889ac-eba5-41db-b706-dce058ce1c6e) | Flush panel, account switcher at the top, current item in brand **text and icon** only, "Products" section with expandable groups; search in the top bar. |
| 5 | Airwallex, web (business finance) | [screen](https://mobbin.com/screens/2022cc2c-c844-4524-8989-6f906a9b8810) | Dark flush panel, two sections (organisation, account), expandable groups with sub-items, current sub-item in brand text with a **left bar**. |
| 6 | Gusto, web (payroll, employer-facing) | [screen](https://mobbin.com/screens/39069fbe-dfd1-459c-95ba-75c3fd2b7d05) | Flush panel with a hamburger in the top bar, icon + label items, nested "Taxes & Compliance" group, current sub-item with a **left bar** and brand text, a "Shortcuts" section; search in the top bar. |
| 7 | QuickBooks, web (accounting) | [screen](https://mobbin.com/screens/493f00d3-7e49-4996-882f-40e02f8a1d1e) | **Labelled icon rail** (Create, Bookmarks, Home, Feed, Reports, All apps) plus a second panel for the section, with a collapse control; current item grey fill. |
| 8 | Revolut, web | [screen](https://mobbin.com/screens/a0d5a427-c7f7-4503-892e-08b77681cba8) | **Labelled rail**: icon with the label underneath (Home, Cards, Analytics, Security); current item's icon in a rounded tile, label bold. |
| 9 | Expensify, web | [screen](https://mobbin.com/screens/090a3c6c-4743-4f76-bbe2-261f78c98c91) | **Labelled rail** (Home, Inbox, Spend, Workspaces, Account) beside a settings panel. |
| 10 | AWS Health Dashboard, web (admin) | [screen](https://mobbin.com/screens/2e83f4b0-7503-4d6e-b103-d61712d69cde) | Collapsible panel ("‹" in its header), tree groups with disclosure triangles, current item in link colour; hamburger to reopen. |
| 11 | Clerk, web (admin) | [screen](https://mobbin.com/screens/3d5572e8-0f48-4e62-9abf-ed8f2e6dab6c) | Nav on a grey page with the content in a floating card; current item a white raised pill; section labels "Configure", "Developers", "Application"; user at the bottom. |
| 12 | Coinbase, Android | [screen](https://mobbin.com/screens/5b159f8d-122d-4062-843f-2564e7f55795) | **Modal drawer** from the left over a grey scrim, holding the profile and secondary items; the primary destinations stay in a bottom navigation bar. |
| 13 | Lloyds Mobile Banking, iOS | [screen](https://mobbin.com/screens/00c91d4e-b681-4e5f-8a2f-a652026da1ca) | **Bottom tab bar** with five labelled destinations (Home, Apply, Payments, Search, Cards). |
| 14 | Wealthfront, iOS | [screen](https://mobbin.com/screens/9bfbb8e0-6a24-44d8-9b26-7bca9a16c7ce) | Bottom tab bar with five **icons and no labels**. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| NN/g, Left-side vertical navigation | https://www.nngroup.com/articles/vertical-nav/ | "Place vertical navigation on the left and use a noticeable design"; avoid two redundant global navigations; don't hide labels behind icons; put less important items at the bottom; don't hide the navigation under a hamburger on desktop. |
| NN/g, Hamburger / hidden navigation study | https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/ | 179 users, 6 sites: hidden navigation was used less (44 % and 56 % on two sites) than combined visible + hidden navigation (89 % on one site); combined navigation was also fastest. |
| GitHub Primer NavList | https://primer.style/components/nav-list | Navigation links for the current context; marks the current view with `aria-current="page"`; up to 4 levels; group parents toggle rather than link. |
| IBM Carbon UI shell left panel | https://carbondesignsystem.com/components/UI-shell-left-panel/usage/ | Use the left panel when there are more than five secondary items; sub-menus expand on click and push items down. |
| GOV.UK Service navigation | https://design-system.service.gov.uk/components/service-navigation/ | Helps people understand they are in a service; the markup has a "Menu" toggle for small screens. |
| Android window size classes (Material 3 breakpoints) | https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes | Compact < 600, medium 600–839, expanded 840–1199, large 1200–1599, extra-large ≥ 1600 dp; they map to Material's compact / medium / expanded. |
| Material 3 drawer / rail, Apple HIG sidebars | m3.material.io, developer.apple.com | Not verified (pages did not render). Not used as evidence. |

## 2. Pattern comparison

| Choice | Kraken | Coinbase | Mercury | Stripe | Airwallex | Gusto | QuickBooks | Revolut | Clerk | Figma (Daniel) |
|---|---|---|---|---|---|---|---|---|---|---|
| Panel | **floating card** | flush | flush | flush | flush, dark | flush | rail + panel | labelled rail | flush on grey | **floating, radius 12** |
| Current item | brand text + icon | tinted pill | grey fill | brand text + icon | brand text + left bar | brand text + left bar | grey fill | icon tile + bold | white raised pill | tinted rectangle, brand text + icon |
| Search | top bar | top bar | top bar | top bar | none | top bar | top bar | none | none | **in the nav** |
| Section labels | no | no | "Workflows" | "Products" | two sections | "Shortcuts" | "Pinned" | no | 3 labels | **"Menu"** |
| Nesting | no | no | 1 level | 1 level | 1 level | 1 level | 2 panels | no | no | no |
| Collapse | "Collapse" button | no | no | no | no | hamburger | yes | n/a (always rail) | no | Full / Folded sizes |
| Collapsed form | (not shown) | — | — | — | — | hidden | **labelled rail** | **labelled rail** | — | **icons only, no labels** |
| Counts | — | — | dot | — | number chips (neutral / indigo) | dot | number | — | — | red pill |

Takeaways:
- The flush full-height panel is the majority; Kraken shows a floating panel works in a finance product without loss of function.
- Global search lives in the top bar in every product that has one.
- When products shrink the navigation to a rail, they keep the labels under the icons (QuickBooks, Revolut, Expensify), matching NN/g's "don't hide labels behind icons". No inspected product uses an icon-only rail as its default.
- On phones, finance apps put 4–5 primary destinations in a labelled bottom bar (Lloyds) and use the drawer for secondary items (Coinbase Android). Unlabelled bottom bars exist (Wealthfront) but contradict the label evidence.
- Counts that are not errors use neutral or brand colour (Airwallex chips, Mercury and Gusto dots).

## 3. Recommendation

- **≥ `breakpoint-lg` (1024): full panel, always visible**, `sidenav-width` 272, floating as Daniel drew it: inset `space-16` from the window edge on `bg-page`, `bg-surface`, `radius-lg`, `border-default`. The panel is sticky and as tall as the viewport minus the insets; its list scrolls inside so the footer (Settings, account) is always reachable. Evidence: Kraken (floating works), NN/g (visible left navigation). It is RSSB's look and costs only 32 px of width.
- **< 1024: modal drawer, no automatic rail.** The top bar shows a Button with the `menu` icon **and the visible word "Menu"** (`aria-expanded`, `aria-controls`); the drawer slides in from the left over `bg-scrim`, flush (no inset, no radius), width `sidenav-width` capped at 100 vw minus `space-48`, focus trapped, Escape / scrim / following a link closes it, focus returns to the Menu button. Evidence: NN/g hidden-navigation study (hidden navigation is found less, so the trigger must be as findable as possible), Coinbase Android, GOV.UK ("Menu" toggle). The brief's automatic icon-only rail between 768 and 1023 is dropped: it hides labels (NN/g), and Kinyarwanda labels do not fit under an icon at 80 px.
- **Collapse is the person's choice, desktop only, off for member products.** `collapsible` (default `false`); officer tools may turn it on: a "Collapse menu" control in the footer (Kraken), the collapsed width `sidenav-collapsed-width` 80 shows icons only, each with a tooltip and the label as its accessible name; the choice is remembered per user.
- **Items**: icon (`icon-20`) + label `content-regular` 16, min height 48, `radius-md`; labels wrap, never truncate. Current item: `bg-primary-subtle` fill + `text-link` label and icon + `aria-current="page"`; the fill shape is the non-colour cue (Coinbase pill, Revolut tile, QuickBooks / Mercury fill). Hover `bg-subtle`.
- **No search field in the nav.** Global search goes in the top bar (6 of 6 inspected products with global search: Coinbase, Mercury, Stripe, Gusto, Kraken, QuickBooks).
- **No generic "Menu" section label.** Section labels (`caption-bold`, `text-muted`) only when the items form two or more real groups (Mercury "Workflows", Stripe "Products", Clerk); less important items go to the footer (NN/g).
- **Counts use a `primary` Badge `sm`**, not `error`: README §5.2 maps "new" to `primary`; `error` only when the count is of overdue or failed items ("2 overdue"). The count is part of the link name ("Claims, 1 new").
- **Flat list in v1.** One level of nesting (a disclosure group as in Gusto, Stripe, Airwallex, Mercury) is the next addition, when a product passes about eight items (Carbon's threshold for a left panel is five secondary items).
- **Phones, future**: a labelled bottom navigation bar for member products with ≤ 5 destinations (Lloyds) would beat the drawer for findability. It is a new component, so it is escalated (DECISIONS E1); until then the drawer above is the standard.

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Floating panel, radius 12, margin, on a grey page | Daniel `563:7960` | Flush is common; floating works (Kraken) | **Keep** at ≥ 1024 (inset `space-16`, `radius-lg`, `border-default`, viewport-tall, inner scroll); flush in the drawer |
| Width 272 / 80 | Daniel Full / Folded | Within the observed range | **Keep** both values |
| Folded: icons only, no labels | Daniel Folded `563:7961` | Rails keep labels (QuickBooks, Revolut, Expensify); NN/g | **Change**: no automatic rail; icon-only collapse only by the person's choice on desktop, with tooltips |
| Search field in the nav | Daniel | Search in the top bar (6/6) | **Change**: remove from SideNav; global search belongs to the top bar |
| "Menu" section label | Daniel | Labels only for real groups | **Change**: drop the generic label |
| Selected: Primary10 rounded rectangle, brand icon + label | Daniel | Tinted pill / fill + brand text is standard | **Keep** (`bg-primary-subtle`, `text-link`) |
| Count: red pill (Error100 / Error700, 4.48:1) | Daniel | Neutral or brand counts for "new" | **Change**: `primary` Badge `sm`; `error` only for overdue / failed |
| Labels 12/14 | Daniel | 14–16 in every product | **Change** (brief already): `content-regular` 16 |
| Settings at the bottom (Neutrals400, 2.61:1) | Daniel | Less important items at the bottom (NN/g) | **Keep** position, **change** colour (brief already) |
| Logo + product name + organisation header | Daniel | Org / product identity at the top (Mercury, Stripe, Airwallex) | **Keep** |
| No hover, focus, collapse control, mobile behaviour | Daniel | Required | **Add**: hover, focus, footer collapse (officer tools), modal drawer < 1024 |

## 5. Open questions answered

- **README §7 Q14a / brief Q1: floating panel or flush edge?** **Floating at ≥ 1024, flush in the mobile drawer.** It is mainly a look; Kraken shows no usability cost when the panel is viewport-tall with its own scroll. Decided, not escalated.
- **README §7 Q14b / brief Q2: search inside the nav?** **No**, global search goes in the top bar (Coinbase, Mercury, Stripe, Gusto, Kraken, QuickBooks).
- **Rail between 768 and 1023?** **No** (see §3); `mode` becomes `"auto" | "panel" | "drawer"` with `auto` = panel ≥ 1024, drawer below.
- **Bottom navigation on phones?** Escalated as a scope decision (DECISIONS E1), not answered here.

## 6. Token and spec implications

- `sidenav-width` 272, `sidenav-collapsed-width` 80 (MISSING): keep.
- `breakpoint-lg` 1024 (MISSING): the only breakpoint SideNav uses. `breakpoint-md` is no longer used by SideNav (Table still needs it).
- `bg-scrim`, `z-overlay` (MISSING) for the drawer; see DECISIONS D-X1 for the stacking order.
- `logo-height` 40 (MISSING): keep.
- Spec: `mode: "auto" | "panel" | "drawer"` (default `auto`); `collapsible` (default `false`); `collapsed` / `defaultCollapsed` / `onCollapsedChange` only when collapsible; remove the search slot; `SideNavItem` `count` renders Badge `primary` `sm` with `countTone: "primary" | "error"` (default `primary`); a `SideNavTrigger` (Menu Button with icon + word) for the top bar.
- Motion: drawer slide and width change over `duration-fast` + `ease-standard`; instant under reduced motion.
