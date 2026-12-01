# IMISANZU "FRONT OFFICE": foundations and everything on the page

- Figma file `IMISANZU` (`F1tX8Qw1e3zbrN1VJxX3jI`), page `FRONT OFFICE` (`611:3102`). Read-only, with the `figma-key` tools only (`get_figma_data`, `download_figma_images`).
- Date: 2026-12-01. Task G7. Extends `audit/imisanzu-ds-v2-audit.md` (sections 1.1 and 2 read one batch of 97 screens, `11417:*`); this file covers the whole page.
- Raw node data: `reference/imisanzu-front-office/raw/<node-id>.txt` (gitignored). Renders: `reference/imisanzu-front-office/*.png` (gitignored), named after their node id.

## 0. How the page was read

| What | Coverage |
|---|---|
| The page itself (`611:3102`) | 16 sections, 1 loose frame (`12102:149372`, a marketing page), 1 loose rectangle (`1249:6576`), 1 loose text |
| Node data, every section, no depth limit | 18 dumps, 10.6 MB, **109,845 nodes**, parsed by script (`get_figma_data` text format: global styles, element templates, components, component sets, node tree). Not read line by line |
| Screens (a frame whose parent is a section) | **678**, of which **517 are 1440 wide** (desktop), 24 are 476 (phone, "Responsiveness view"), the rest are boards and flows (4400, 5875, 3277 ...) |
| Read fresh today | 14 sections. Reused from the 2026-11-30 read (same file, one day old): `10447:92481` (Pension for Re-employed Pensioner, 36,800 nodes), `12001:161577` (OH Survivor's guest portal) and `12102:149372` |
| Renders | 24 PNGs at scale 0.5 or 1 in `reference/imisanzu-front-office/`, each opened and looked at; listed beside the finding they support |

**What could not be read**
- Library masters (Button, Badge, Input sets live in the team's `Design System` file; in this file a set answers as a stub). So only the variants and states that some screen uses are known. Hover, pressed and focus looks of buttons appear nowhere on the page.
- Variable collections and modes: the tool returns resolved values and the names of styles only.
- The tool returns a fill as Figma CSS: gradients are given as `linear-gradient(<angle>, rgba() <stop>%, ...)`. Every gradient below is quoted exactly as returned.
- Hidden layers are returned like visible ones; where a layer sits outside its frame (off canvas) this is said.

## 1. Foundations

### 1.1 Gradients

63 distinct gradient fills and strokes on the page, **2,859 layers**. Grouped by job; near-duplicates are named as one.

| # | Job | Exact gradient (as Figma gives it) | Layers | Where (node, render) | Verdict |
|---|---|---|---|---|---|
| G1 | **The brand gradient**: the top bar and the side menu's promo card | `linear-gradient(0deg, rgba(64, 35, 255, 1) 0%, rgba(44, 30, 159, 1) 100%)` = `#4023FF` → `#2C1E9F` | **880** (top bar 1440 x 72 on 433 screens, promo card 225 x 132 on 425), 16 sections | top bar `11417:180658` (`top-bar-11417-180658.png`); promo `3859:109768` (`nav-promo-card-3859-109768.png`) | Token `gradient-brand` (exact stops) |
| G1a | brand, variation: the member summary ("Profile Summary") and dashboard figure cards | `linear-gradient(0deg, rgba(28, 9, 154, 1) 0%, rgba(64, 35, 255, 1) 100%)` = `#1C099A` → `#4023FF` | 141, 8 sections | summary `4718:107145` (1132 x 125, `screen-claim-active-contributors.png`), `3859:109703` | Folded into G1: same hue, one end a step deeper |
| G1b | brand, variation: a deep record card | `linear-gradient(0deg, rgba(23, 18, 43, 1) 0%, rgba(55, 37, 199, 1) 100%)` | 8, 2 sections | `4718:106613` (`claim-dark-card-4718-106613.png`) | Folded into G1 |
| G1c | brand, variation: dashboard member card | `radial-gradient(circle at 80% -20%, rgba(55, 37, 199, 1) 0%, rgba(55, 37, 199, 0.58) 100%)` | 1 | `11417:157136` (`screen-dashboard.png`) | Folded into G1 (one-off) |
| G2 | **The deep brand gradient**: the sign-in welcome panel ("Welcome to the Imisanzu Platform", logo, one line, "Create account" card) | `linear-gradient(180deg, rgba(25, 25, 112, 1) 0%, rgba(44, 30, 159, 1) 100%)` = `#191970` → `#2C1E9F` | **502** (one panel parked off canvas, x 1496, on 502 screens of 8 sections) | `5669:90311` (`offcanvas-deep-panel-5669-90311.png`) | Token `gradient-brand-deep` |
| G2a | its inner card | `linear-gradient(180deg, rgba(62, 53, 180, 1) 0%, rgba(54, 44, 189, 1) 100%)` | 502 (inside G2) | `5669:90324` | Not a token: a lighter tile on the panel, drawn as a fill on G2 |
| G3 | **The hero gradient**: "Apply for Services" banner, radial blue | `radial-gradient(circle at 50% 50%, rgba(0, 115, 170, 1) 0%, rgba(5, 108, 168, 1) 22%, rgba(18, 89, 161, 1) 53%, rgba(39, 59, 150, 1) 90%, rgba(46, 49, 146, 1) 100%)` | **34**, 4 sections | `3751:76064` (`hero-radial-3751-76064.png`), `11417:180703` | Token `gradient-hero` |
| G4 | **The page wash**: lavender into white behind the page-title strip | `linear-gradient(180deg, rgba(175, 168, 233, 1) 0%, rgba(255, 255, 255, 1) 24%)` = `#AFA8E9` → white at 24% | **391** (1200 x 92 title strip on 374 screens), 8 sections | `5669:90278` | Token `gradient-wash` |
| G4a | wash, variation: the **modal wash** (same colours, white by 17%) | `linear-gradient(180deg, rgba(175, 168, 233, 1) 0%, rgba(255, 255, 255, 1) 17%)` | **90** modal panels; also 22% (5) and 21% (2) | modal `3859:88740`, `3577:50863` | Token `gradient-modal-wash` (task B3) |
| G4b | wash, variation: phone pages | `linear-gradient(181deg, rgba(215, 211, 244, 0.65) 0%, rgba(245, 245, 244, 1) 44%)` | 26, 2 sections | `3850:79260` (`page-wash-181deg-3850-79260.png`) | Folded into G4 |
| G5 | **The error wash** on the "not eligible" modal | `linear-gradient(180deg, rgba(255, 143, 143, 1) 0%, rgba(255, 255, 255, 1) 22%)` | 4, 4 sections | `11417:157399` | Token `gradient-modal-wash-error` (task B3) |
| G6 | **The promotional gradient**: indigo to magenta banners ("Voluntary Scheme", "Join Voluntary Pension") | `linear-gradient(90deg, rgba(44, 30, 159, 1) 0%, rgba(183, 44, 143, 1) 100%)` = `#2C1E9F` → `#B72C8F` | **29**, 7 sections | `3539:56028` (`promo-card-3539-56028.png`), `3851:82590` | Token `gradient-promo` |
| G7 | Full-page sign-in background (indigo to blue, left to right) | `linear-gradient(90deg, rgba(55, 37, 199, 1) 0%, rgba(70, 102, 244, 1) 99%, rgba(55, 37, 199, 0.2) 100%)`; variations to `#375AF8` (1), to `#6FB1FC` (5), 180deg on phone (5) | 72 + 11, 5 sections | `1131:9955` (`screen-login-3.png`), `5660:161815` (`screen-guest-portal-login.png`) | **Not a token.** A second sign-in look beside G2; ours is a brand panel plus a form panel, which G2 draws. Owner decision (section 3) |
| G8 | Thin progress fills and tracks (bars 5 to 8 high) | `linear-gradient(71deg, rgba(28, 9, 154, 1) 5%, rgba(64, 35, 255, 1) 100%)` on a 20% track; `270deg` amber (3) | 22 + 22 + 3 | `3844:46869` | Not a token: our ProgressBar is a flat `bg-progress` |
| G9 | Gradient text (page titles fading to white, a heading to amber) | e.g. `linear-gradient(155deg, rgba(255, 162, 4, 1) 2%, rgba(255, 255, 255, 1) 100%)` | 8 (3 + 2 + 2 + 1), 3 sections | `10733:105790` | Not adopted: never on text (contrast cannot be checked, rule 2 below) |
| G10 | One-offs: OH banner `117deg #1E139B → #12087D` (5), success banner wash at 80% (2), card glass highlights (8 + 1 + 1), button edge sheens (4 + 2 + 1), stepper sheens (22 + 22 + 14), marketing page `12102:149372` (11 kinds, 1 each) | as listed in the raw data | ~150 | `11400:148805` (`oh-banner.png`) | Not tokens (one section each, or decoration inside another component) |

**Rules the counts support** (applied in `DESIGN.md` and `/foundations/gradients`): a gradient is a brand surface under white text (G1, G2, G3, G6) or a wash that fades into the surface under dark text (G4, G4a, G5). It is never a button, a table, a field or text (no button on the page has a gradient fill, see 1.6; G9 is the only gradient text and it fails contrast at its light end). The top bar is the one place Figma puts G1 that our system does not: `specs/top-bar.md` keeps a white bar (decided in G3, `top-bar` rule "no brand bar"), so G1 lives on the member summary, the promo card and the sign-in panel instead.

### 1.2 Colour by role

Counts are layers on the whole page (text: text layers; fill: shapes and frames, not icons; stroke: edges; icon: vector fills). "Ours" names the primitive and the semantic tokens that resolve to it in light.

**Text, 64 values**

| Value | Layers | Ours | Contrast on white | Note |
|---|---|---|---|---|
| `#FFFFFF` | 5,490 | `white` (`text-on-primary`) | | |
| `#637083` | 5,262 | `neutral-500` (`text-muted`) | 5.03 | 4.61 on `#F4F5F8` |
| `#10161D` | 2,634 | `neutral-900` (`text-primary`) | 18.19 | |
| `#3725C7` | 1,835 | `primary-600` (`text-link`) | 9.33 | |
| `#2A2F4E` "Navy" | 1,718 | none | 13.00 | a fourth near-black; ours is one (`text-primary`) |
| `#101828` | 1,550 | none | 17.75 | Untitled UI's grey 900, from library parts |
| `#344054` "Gray/700" | 1,353 | none | 10.46 | Untitled UI's grey 700; ours `text-secondary` `#414e62` |
| `#838AA2` "Dark Grey" | 1,258 | none | **3.43** | fails 4.5 |
| `#97A1AF` | 1,211 | `neutral-400` | **2.61** | fails 4.5; ours never uses it for text |
| `#141C24` | 939 | none | 17.19 | |
| `#CC8801` | 795 | none (`warning-700` is `#CC8203`) | **2.96** | badge text, fails |
| `#000000` | 626 | none | 21 | |
| `#707F8A` "Grey" | 384 | none | **4.12** | fails 4.5 |
| `#F20D0D` | 380 | `error-600` | **4.34** | fails 4.5; ours `text-error` is `error-700` |
| `#15A65E` | 111 | `success-700` | **3.16** | fails 4.5; ours `text-success` is `success-800` |
| 49 more | 1 to 442 | | | `#F2F4F7`, `#F9F9FB`, `#E4E7EC` (on dark), translucent whites |

**Fill, 107 values** (top 16)

| Value | Layers | Ours |
|---|---|---|
| `#FFFFFF` | 7,277 | `white` (`bg-surface`, `bg-page`, `bg-raised`) |
| `#1A1B23` | 1,293 | none: a library text-colour variable ("LiftKit on-surface") on menu items, drawn behind |
| `#3725C7` | 1,232 | `primary-600` (`bg-primary`) |
| **`#4933FF`** | **1,083**, 13 sections | none. The bright accent on a G1 surface: "My Applications" in the top bar (`11417:180664`, `button-topbar-4933ff-11417-180664.png`), the notification bell, the promo card's button (`nav-promo-card-3859-109768.png`). Added: `primary-450` + `bg-brand-accent` |
| `#F9F9FB` | 1,069 | `neutral-50` (`bg-subtle`) |
| `#F2F4F7` | 843 | `neutral-100` (`bg-muted`, `bg-secondary`) |
| `#FFECCD` | 785 | `warning-100` (badge fill) |
| `#EBE9F9` | 589 | `primary-50` (`bg-primary-subtle`) |
| `#E4E7EC` | 453 | `neutral-200` |
| **`#F4F5F8`** | **434**, the page background of **431 of 678 screens** (`5669:90277`) | none. Added: `neutral-75`; `bg-canvas` light now points at it |
| `#15A65E` | 401 | `success-700` |
| `#F9F8FD` | 299 | none (a lavender row tint, the stepper's current step) |
| `rgba(16, 24, 40, 0.7)` | 97 | the scrim, 1.5 |
| `#FFF6E6` | 70 | `warning-50` |
| `#48E597` | 52 | `success-500` |
| `#FCF1F1` | 43 | `error-50` |

Screen backgrounds: `#F4F5F8` 431, G7 gradient 72, `#FFFFFF` 61, `#3725C7` 45 (boards), G4b 26, `#F9F8FD` 9, others 34.

**Stroke, 59 values** (top 10): `#E4E7EC` 5,861 (`neutral-200`, `border-default`); `#3725C7` 812 (`border-primary`); `#CED2DA` 738 (`neutral-300`, `border-soft`); `#D1F9E5` 424 (the green check-circle halo); `#F2F4F7` 312; `#DEE1E7` 129 (none); `#E6E9F2` 73 (none, the outlined button's instance edge); `#EBE9F9` 62; `#FFFFFF` 59; `rgba(0, 0, 0, 0.1)` 47 (section frames, not UI).

**Icon colour, 31 values** (top 6): `#E4E7EC` 905 (the bulk icon's light part), `#15A65E` 430, `#F20D0D` 367, `#3725C7` 137, `#EBE9F9` 85, `#FFFFFF` 53. Bulk icons are drawn in two colours, the light part in `#E4E7EC` or `#EBE9F9`.

### 1.3 Radius by kind of thing

| Kind | Figma radius (layers) | Consistent? | Ours | Decision |
|---|---|---|---|---|
| Button (library, `_Button base`) | 8 (3,499); 6 (31), 5 (29), 7 (17), 49 (62, the text button) | yes, 8 | `button-radius` 8 | **same** |
| Field (Input) | 8 (25), 10 (7), 2.33 (12, a scaled copy) | mostly 8; the V2 audit read 10 on the default box and 8 when focused | `radius-md` 8 | same where consistent; ours stays 8 |
| Dropdown menu panel | 10 (271) | yes, 10 | `radius-md` 8 | ours stays: 10 is off the 4 grid, and the field above it is 8 |
| Menu item (side menu) | 7.04 (1,298), 8.16 (427), 10 (133), 6 (4) | no: three values | `radius-md` 8 | ours stays |
| Checkbox / radio box | 8 (226, the checkbox frame), 6 (165), 4 (41), 100 (33, radio), 10 (21) | no | `radius-sm` 4 | ours stays |
| **Badge** (library) | **4 (845)**, 8 (19), 16 (15) | yes, 4 | was `radius-full` (G2 pill) | **aligned: `radius-sm` 4** (task B1) |
| Card, white panel 200 wide or more | 10 (579), 8 (185), 11 (87), 6 (10), 16 (8), 12 (5) | no: 10 leads, then 8 and 11 | `radius-lg` 12 (Card `radius-xl` 16 page cards) | ours stays (three values; 10 and 11 are off grid) |
| Modal panel | **10 (93)**, 24 (5), 16 (1) | yes, 10 | was `radius-xl` 16 | **aligned: `radius-lg` 12**, the token nearest to 10 (10 is off the 4px grid); a Card inside a modal is a subtle tile at `radius-md` 8 (task B3) |
| Side bar | 0 16 16 0 (433) | yes | flush, no radius (G3 canvas shell) | ours stays: the App shell is a canvas with a rounded page panel (`radius-xl` 16) |
| Promo card (side menu) | 8 (426) | yes | none yet | for the next builder (Part 2) |
| Member summary strip | 10 (272) | yes | `radius-xl` 16 (MemberSummary) | ours stays (page-level card radius) |
| Avatar, status dots, pills | 4,689, 744, 9,522, 41, 54.96, 100 (all "fully round") | yes, round | `radius-full` | same |
| Top-bar button "My Applications" | 6 | one place | `button-radius` 8 | ours stays |

### 1.4 Edges (stroke width and colour) by kind

| Kind | Figma | Ours | Decision |
|---|---|---|---|
| Card, panel | 1 px `#E4E7EC` (143) or 1.02 px `#E4E7EC` (326, a scaled copy); bottom-only 1 px `#E4E7EC` on strips (423) | `border-default` `#e4e7ec`, `border-width` 1 | **same** |
| Field (Input) | 1 px `#E4E7EC` (9 here; 39 in the V2 batch), focus 1 px `#3725C7` | resting `border-soft` `#ced2da`, hover and focus `border-primary` | **ours stays**: `#E4E7EC` is 1.24:1 on white; a field's resting edge must stay visible (`DESIGN.md` Colour), and the state edges carry 3:1 |
| Dropdown menu | 1 px `#E4E7EC` (228) | menu `border-default` | same |
| Outlined button | base 1 px `#E4E7EC` (90), instance 1 px `#E6E9F2` (73) | `border-soft` `#ced2da` + `shadow-control` | ours stays (same reason as the field) |
| Primary button | 1 px `#3725C7` (84), the same as its fill | none | same look |
| Checkbox / radio | 1 px `#CED2DA` (191) | `border-soft` | **same** |
| Current side-menu item | left bar 3.06 px `#3725C7` (426) | `bg-primary-subtle` fill, no bar | ours stays (component, not foundation) |
| Modal panel | 2 px `#FFFFFF` (5, the "not eligible" panel), 1.02 `#E4E7EC` (16, form modals), none (the 90 wash modals) | none | ours stays: no edge, shadow only |

### 1.5 Shadows and the scrim

| Figma recipe | Layers | Used on | Ours | Decision |
|---|---|---|---|---|
| **"Shadow/xs"** `0px 1px 2px 0px rgba(16, 24, 40, 0.05)` (named style) | 1,423 buttons + 356 other + 26 fields + 10 cards = **1,815** | every library button, field boxes | `shadow-control` was `0px 1px 2px 0px #10161d0d` | **aligned exactly**: `0px 1px 2px 0px #1018280d` |
| **"Drop Shadow"** `0px 4px 30px 0px rgba(21, 25, 49, 0.05)` (named style) | **1,414** | the top bar's "My Applications", cards that float, the promo card's inner parts | `shadow-subtle` was `4px 4px 30px -10px #10161d0d` | **aligned exactly**: `0px 4px 30px 0px #1519310d`; still only for things that rest above the page and are not cards (`DESIGN.md` Elevation) |
| `0px 0px 21px 0px rgba(21, 25, 49, 0.03)` | 957 | side bar, member strip | none | not adopted: under 0.05 it does not read; the shell has no shadow |
| `0px 0px 45px 0px rgba(0, 0, 0, 0.34)` | 485 | the circular help button (bottom right) | none | not adopted (one floating button) |
| `0px 4px 0px 0px rgba(50, 25, 213, 0.65)` (hard indigo underline) | 474 | the promo card (425), the member summary (27), banners (22) | none | for the next builder: the promo card's look (Part 2); not a foundation |
| `0px 0px 26px 0px rgba(0, 0, 0, 0.11)` | 71 | modal panels (wash modals) | `shadow-float` `4px 4px 26px 0px #3725c71a` | ours stays: same blur; ours is the RSSB indigo tint at 10% |
| `0px 0px 55px 0px rgba(21, 25, 49, 0.19)` | 13 | the "not eligible" and info modals | `shadow-float` | ours stays |
| `0px 0px 0px 3.25px rgba(21, 166, 94, 0.54)` | 430 | the green check circle's halo | none | not adopted (a focus look used as decoration) |
| 75 more recipes | 1 to 137 each | | | one-offs |
| **Scrim** `rgba(16, 24, 40, 0.7)` with **"Background blur/md"** `backdrop-filter: blur(8px)` | **96 of 102** modal overlays, 14 sections (`3844:45861`); 3 at 0.62 alpha, 1 without blur, 2 with no scrim | every modal | `bg-scrim` was `#10161d80`, no blur | **aligned exactly**: `bg-scrim` light `#101828b3`, new `scrim-blur` 8px behind modals and drawers |

### 1.6 The buttons: flat, not gradient

The owner believes the team's buttons use a gradient. **They do not.** Across 1,655 library Button instances on 16 sections, every `_Button base` is a flat fill:

| Type (component id) | Instances | Fill | Label | Radius | Height | Shadow | Render |
|---|---|---|---|---|---|---|---|
| Primary Medium (`981:6136`) | 286+ | flat `#3725C7` | `#F9F9FB` 14/20/700 | 8 | 40 (padding 8 16) | Shadow/xs | `button-primary-3851-85080.png` |
| Primary Large (`981:6104`) | 49 | flat `#3725C7`, 1 px `#3725C7` edge | white 16/20/700 | 8 | 52 (padding 16) | Shadow/xs | `button-primary-52-3837-75550.png` |
| Secondary Medium (`981:6179`) | 301 | flat `#F2F4F7` | `#3725C7` (190) or `#10161D` (41) 14/20/700 | 8 | 40 | Shadow/xs | `button-secondary-3851-85079.png` |
| Secondary Small (`981:6158`) | 47 | flat `#F2F4F7` (some `#EBE9F9`) | 12 or 13 / 20 / 700 | 8 (6 on 5) | 28 (padding 4 16) | none or Shadow/xs | |
| Outlined (`981:6284`) | 83 | flat `#FFFFFF` or `#F9F9FB`, 1 px `#E4E7EC` | `#10161D` 14/20/700 | 8 | 36 to 54 | none | `button-outlined-3844-77211.png` |
| Tertiary / link (`981:6221`, `1204:15804`) | 589 + 44 | none | white or `#10161D`, underlined; `#3725C7` 12/20/800 | 8 | 36 | Shadow/xs on the base | `button-tertiary-3844-76760.png` |
| Primary Small (`981:6147`) | 29 | flat `#3725C7` | `#F9F9FB` **10**/20/700 | 6 | about 28 | Shadow/xs | |
| Hand-drawn "My Applications" (top bar, `11417:180664`) | 433 | flat **`#4933FF`** on the G1 bar | white 14/20/700 | 6 | 44 (padding 12 24) | Drop Shadow | `button-topbar-4933ff-11417-180664.png` |

Where the "gradient look" comes from: (1) buttons **sit on** gradient surfaces (the bright `#4933FF` button on the G1 top bar and on the G1 promo card, `nav-promo-card-3859-109768.png`); (2) on the G6 promo banners a button is a translucent `rgba(159, 130, 221, 0.36)` fill with a **gradient edge** `linear-gradient(90deg, rgba(255,255,255,0.39) 0%, rgba(255,255,255,0.29) 100%)` (6 layers, `I3539:56554;354:1527`, `button-on-promo-3539-56554.png`); (3) one outlined "Contact Us" button has a 132deg indigo gradient edge (1 layer, `I11417:157143;354:1665`, `button-gradient-stroke-11417-157143.png`). No button fill is a gradient. Our Button stays flat; the bright accent `bg-brand-accent` is for a button or bell placed on a gradient surface.

## 2. Everything on the page

Verdicts: **have, same** / **have, differs: how** / **missing**. "Next builder" marks a row that task G7 does not build (Addendum 1, C): each such row holds what a builder needs.

### 2.1 Pop-ups (modals)

102 overlays, 14 sections. 96 sit on the same scrim, `rgba(16, 24, 40, 0.7)` + `backdrop-filter: blur(8px)` (style "Background blur/md"), centred, padding 300 0 on a 1440 x 1311 frame. 100 panels, by kind (counts are panels; titles as drawn):

| Kind | Panels | Example (render) | Anatomy in numbers | What makes it good | Verdict |
|---|---|---|---|---|---|
| **Result: congratulations / done** ("Congratulations" 21, "YAY! Proof of Payment Downloaded!" 2, "Reminder has been set!" 2, "Payment Method Updated Successfully!" 2, "Deduction details Updated Successfully!" 2, "Ticket Received!" 2, "Your Information was shared Successfully!" 1, "Document has been downloaded!" 1) | **33** | `3859:88740` in `3859:88716` (`modal-congratulations-3859-88716.png`, `oh-message-10955-99805.png`); `3496:40574` (`modal-success-download-3496-40574.png`) | width 409 (phone) / 412 / 458; radius 10; fill white under the **modal wash** G4a (`#AFA8E9` → white by 17%); shadow `0 0 26 0 rgba(0,0,0,0.11)`; close: 25 grey disc, top right, 14 from the edges; **confetti**: one still vector 608 x 236 spilling past the panel's top edge (`3859:88744`, pink, amber, blue, purple and green flecks) on the "Congratulations" panels; a **green tick in a soft green ring**, 93 across (`tick-circle`), centred; title centred 18/23.55/700 black (or 20/29.6/800, or indigo `#3725C7` on "YAY!"); one sentence in a `#F2F4F7` box, radius 6, with the reference number in `#3725C7` ("PA2502A014"); one full-width primary button 40 high ("Back", "Continue", "Back to home") | one look for every "done": a wash, a big tick, the reference shown at once, one way on; the confetti says "this is a milestone" without words | **have, differs**: our Modal result form (G5) has the status icon in two shells and the title; no wash, no confetti, no reference box. **Aligned in B3**: wash token, still confetti on `result="success"` (`celebrate`), shown still under reduced motion |
| **Form with the wash** ("Edit Payment Channel" 7, "Edit RAMA Deduction Details" 2, "Edit Contribution details" 1, "Download Certificates" 2, "Select Language" 3, "Medical diagnosis & reporting" 2, "Add an eyewitness" 2, "Make OH declaration" 1, "Benefits details" 1) | **21** | `3577:50863` (`modal-form-wash-3577-50863.png`) | width 700 / 740 / 848; radius 10; padding 29 24 20 (or 14); the same wash; title left 21/23.55/700; close top right; two-column fields; buttons at the end, right-aligned: secondary "Cancel" (`#F2F4F7`) then primary | quiet brand cue at the top, roomy fields, actions bottom right with the main one last | **have, differs**: ours 440 / 576 / 640 / 800 wide, radius 16, actions in a footer; **aligned in B3**: the wash, radius `radius-lg` (12), scrim and blur |
| **Form with an edge, no wash** ("Add dependent" 4, "Add beneficiary" 4, "Edit Beneficiary details" 2, "Add sibling" 1, "Add a dependent/beneficiary" 2, "Member details" 1, untitled 7) | **21** | `8640:139468` (`modal-form-edge-8640-139468.png`) | width 800 / 887 / 1132; radius 10; padding 24; 1.02 px `#E4E7EC` edge; title 18 to 20 / 20 / 700; close "close modal" glyph; Cancel then primary | | **have, differs** (as above); the edge is not adopted (a modal floats on its shadow) |
| **Information** ("How we got the estimate" 10, "Old age pension" 2, "Terms and Conditions" 1) | **13** | `11417:157507` (`modal-info-11417-157507.png`) | width 552; radius 10; the page wash G4 (24%); text 16/26/500 `#637083`; a "Close" secondary button or none | | **have, differs** (ours: an info Modal with one "Close" button) |
| **Not eligible (error)** ("You're no eligible for Pension!" 2, "Reason for Pension Ineligibility" 1) | **3** | `11417:157399` (`modal-not-eligible-11417-157399.png`) | width 552, height 240; radius 10; **error wash** G5 (`#FF8F8F` → white by 22%); 2 px white edge; shadow `0 0 55 0 rgba(21,25,49,0.19)`; title 18/20/700 with the emoji-sad icon (24) before it; a header rule 1 px `#CED2DA`; no button, close only | the tone of the wash tells the result before the words | **have, differs**: our result `error` uses the status icon; **aligned in B3**: the error wash on `tone="error"` |
| **Confirm** ("Are you sure you want to update your deduction details" 4, "Confirm details" 2) | **6** | `3579:45346` | width 848; wash; title 21/23.55/700 (22/32/800 once); Cancel then primary (once reversed: "Confirm Details" first) | | **have, same** in intent (ours: confirmation Modal) |
| **OTP verification** | 1 | `11010:179217` (`modal-otp-11010-179217.png`) | width 600; a **brand wash** `linear-gradient(180deg, rgba(64,35,255,1) 0%, #FFFFFF 35%)`; 1 px `#E4E7EC`; padding 24 24 32 | | one-off; not tokenised |
| **Support chat panel** ("Welcome to Imisanzu Support center !") | 1 | `4801:115053` (`screen-claim-active-contributors.png`) | a 553 wide side panel with an indigo header, a chat thread of questions and chips | | **missing** (next builder: a guided "File a claim" chat; our CommentThread is the closest part) |
| **Country of residence** | 1 | `11417:150907` | width 1200, radius 16, padding 24 | | one-off |

Scrim exceptions: 3 at 0.62 alpha (`4801:115050`), 1 without blur, 2 without a scrim (the email board's "Modals" layer).

### 2.2 Tooltips and popovers

No layer on the page is named or built as a tooltip (searched every node name for tooltip, tip, hint, popover, info bubble). What exists:

| Kind | Layers | Node (render) | Trigger | Shape | Verdict |
|---|---|---|---|---|---|
| **Popover with an arrow**: "Turn off reminders" with a switch and a "Change time" link | 2 (`PV/Filiing Declaration`) | `11417:185670` (`popover-arrow-11417-185670.png`) | the reminder bell on the declaration page | white, radius 10, shadow `0 0 45 0 rgba(0,0,0,0.2)`, padding about 16; an 18 x 18 white triangle (radius 3) at the top right, 9 above the edge; title 14/600 black, link 12/400 `#97A1AF` underlined (2.61:1, fails); a switch 40 x 20 `#3725C7` | **have, differs**: our Popover has no arrow; the link colour would fail. Next builder: an arrow option on Popover |
| **Notification popover** ("Notification", on hover) | 3 | `1682:53825` (`on-hover-1682-53825.png`) | hover on the bell | white panel, radius about 16, a lavender header row, items with avatar, name, action in indigo bold, quoted message in a bordered box, "View Application →" | **have, differs** (ours: Notification center) |
| **Info circle beside a label or figure** | 60 (`vuesax/bulk/info-circle` 49, `Icon/Essential/info-circle` 11) | `3850:47358` | none drawn: no bubble exists for them | bulk info icon 16 to 20 | **missing**: the hint each one stands for is not drawn. Next builder: decide Tooltip (short label) vs Popover (a sentence) per place; ours has Tooltip and HoverCard |

The owner's "different kind of tooltip according to certain components" could not be found as drawn layers on this page; it may live on BACK OFFICE or in the library file. Said plainly so the next task can look there.

### 2.3 The side menu's promo card

| Item | Value |
|---|---|
| Nodes | `I11417:180674;1636:129759` (225 x 132), `3859:109768` (266 x 136, phone); **426 layers**, 13 sections, on every screen with a side menu. Renders `nav-promo-card-11417.png`, `nav-promo-card-3859-109768.png` |
| Surface | G1 brand gradient `linear-gradient(0deg, #4023FF 0%, #2C1E9F 100%)`, radius 8, **hard indigo underline** shadow `0px 4px 0px 0px rgba(50, 25, 213, 0.65)` |
| Content | padding 16 14; title "Want to go further?" 14/20/700 white; text "Contribute voluntarily and ensure a stronger financial future!" 10/16/500 `#F2F4F7` (white on G1: 7.24 to 11.71:1); button "Start Contributing Voluntarily": fill `#4933FF`, radius 5, padding about 6 15, 10/20/600 white, Drop Shadow; close: a 16 x 16 disc at the top right corner |
| Place | the foot of the side menu, above nothing (the V2 audit: our footer holds Settings, Support and the UserChip) |
| Verdict | **missing**. Next builder: a `SideNavigationPromo` slot in `side-navigation`'s footer above the UserChip, on `bg-gradient-brand` with `text-on-primary`, the button `bg-brand-accent` (Button needs an `accent` look or a Button `variant` on gradient surfaces), dismissible (close is a 24 target at least, not 16), text at 14 (`caption-regular`) not 10 |

### 2.4 Icon usage by place

3,919 icon instances whose component names their style (every icon on the page could be classed): **Bulk 3,206 (82%)**, TwoTone 408 (10%), Linear 291 (7%), Bold 14. Place is read from the layer's parents.

| Place | Linear | Bulk | TwoTone | Bold | Sizes (count) | Example |
|---|---|---|---|---|---|---|
| Side menu items | 75 (chevrons, collapse arrow) | **2,206** (Home 435, Briefcase 427, Settings 421 ...) | | | 18 (1,720), 24 (438), 16 (48) | `I3844:77211;354:1666` |
| Inside a button (with a label) | 18 (arrows) | **131** (Notification 22, Profile 20, Money 18, Arrow_Square_Down 28) | | 14 (round arrow) | 16 (101 + 18 + 14), 24 (15), 14 (11) | `I3859:90437;354:1576` |
| Inside a field or a menu | **17** (chevrons, arrows) | 80 (Document_Text 38 and trash 36 are actions in an upload row, not field affordances) | | | 24 (73), 18 (12) | `3572:89252` |
| Top bar | | 19 (menu toggle, phone) | **406** (search, in "My Applications") | | 18 (406), 24 (19) | `5669:90337` |
| Cards, figures, banners, other | 181 (chevrons in cards 94, arrows 38) | **544** (people, calculator, document, Arrow_Square_Down 112) | | | 20 (255 + 99), 18 (120), 24 (70) | `3850:47306` |
| Stepper (progress rail) | | **175** | | | 21, 18, 15 | `3844:44713` |
| List and table rows | | **20** | | | 20 (15), 24 (5) | `3415:80238` |
| Modal header or body | | **26** | | | 24, 21, 8 | `3851:84039` |
| Badges | | 3 | 2 (arrow) | | 12, 20 | `3851:83535` |
| Empty state | | 2 | | | 21 | `12001:161764` |

**What the counts say**: bulk is the house style for every icon that names a thing (menu items, cards, rows, modal headers, buttons with a label); linear is kept for direction (chevrons and arrows) and field affordances; two-tone appears for one glyph, search. Rule written in `DESIGN.md` Iconography and enforced by lint (task B2): bulk for side-menu items, standalone icons, card, row and modal-header icons and the leading icon of a labelled Button; linear for chevrons, arrows, field affordances and every icon that is a control's only content (it must stay clear at 16 and 20); two-tone for the search trigger. Figma's icon sizes 18, 21, 15, 14 map to ours 16, 20, 24.

### 2.5 Badges and tags

879 Badge instances (library `11608:170592` and an older set), 10 sections.

| Shape | Badges | Radius | Padding | Height | Text | Fills and text | Example (render) |
|---|---|---|---|---|---|---|---|
| **Rectangle, small corner** | **845** | **4** | 4 8 (most), 2 8, 2 10, 4 16 | 24 to 28 | 10 to 12 / 20 / 600 | warning `#FFECCD` / `#CC8801` (2.56:1, fails); success `#BAF5D8` or `#D1F9E5` / `#15A65E` (2.77:1, fails); neutral `#E4E7EC` / `#10161D`; primary `#EBE9F9` / `#3725C7` | `I3850:47721;417:5122` (`badge-warning-r4.png`), `3859:90195` (`badge-success-paid-r4.png`) |
| Rectangle, radius 8 | 19 | 8 | 4 8, 4 16 | | 10 / 18 / 600 | warning, destructive; used for sentences ("For these services. Please visit our nearest branch") | `3851:82282` |
| Pill | 15 | 16 | 2 8 | 22 | 9 / 18 / 600 | success, warning | `3572:89247` (`badge-success-r16.png`) |

Verdict: **have, differs**. **Aligned (B1)**: our Badge takes the rectangle, `radius-sm` (4, the exact Figma value). Ours stays on text size (14, `caption-medium`) and on its colours (dark text on the tint, which pass 4.5:1).

### 2.6 Email templates and text-message (SMS) previews

| Item | Node (render) | Structure | Copy | Verdict |
|---|---|---|---|---|
| **Email notification board** | `3576:41045` (2474 x 1930) holding a Gmail mock `3576:46666` (`email-gmail-mock-3576-46666.png`) | inside a mail client frame: a 1112 wide body `3576:46668` on `#F9F9F9`, radius 20: the RSSB logo centred (80 high), a white card with an illustration band (`#F4F5F8`, "Mail sent" drawing 72 x 80), a greeting "Dear John Doe 👋", two paragraphs with an inline link (`dynamiclink.rssb.rw`) and a support email, a condolence line, "Best Regards,", and a footer bar in amber (`#F9BE5B`-like) with "Support · Privacy policy · Email preferences" | placeholder Latin text; the condolence sentence ("Our heartfelt condolences go out to the family …") shows it is the survivor's notice | **missing**. Next builder: an email template (logo, card, illustration slot, greeting, body, sign-off, footer links), table-based HTML, 600 wide, our colours; the 👋 emoji and the amber footer are not ours |
| **Text message (iMessage) preview** | `3576:47716` (3074 x 1921), phones `3576:47722` (813 x 1447) (`sms-imessage-board-3576-47716.png`) | an iPhone frame titled "Member's Phone" (amber label), the RSSB sender with an indigo "R" avatar, a timestamp, one grey bubble | "We regret to inform you of the passing of Julie Ineza. Pension payments have been stopped to prevent overpayments, and registered dependents will be notified. For assistance, contact **4044**." (4044 in indigo) | **missing**. Next builder: an SMS preview block (sender, time, bubble; 160-character count; the short code as the only link) for documenting message copy, not a product component |
| Second phone board | 4 boards in the same section (`3576:47720` group) | the same phone frame, other messages | not read one by one | not read in detail |

### 2.7 Everything else we lack or draw differently

From every repeated component and frame name on the page (names used 10 times or more, or on 2 sections or more), beyond the V2 audit's 34 rows:

| Thing | Count | Node | Anatomy | Verdict |
|---|---|---|---|---|
| Top bar on the brand gradient with "My Applications" (`#4933FF`) and the language selector | 490 | `11417:180658` | 1440 x 72, G1, logo 37.5 x 34, button 44 high radius 6 with a two-tone search icon 18, language selector 24 globe + "English" Sofia Pro 14 | **have, differs**: our Top bar is white (decision G3). The bright button is now `bg-brand-accent` for gradient surfaces |
| Side menu promo card | 426 | 2.3 | | **missing** (next builder) |
| Page title strip on the wash ("Page / Header / Title") | 427 | `5669:90278` | 1200 x 92, G4, title 18/700 + one line 16/400 `#637083` | **have, differs**: our PageHeader hides the title on menu pages; the wash is now `gradient-wash`, allowed as a landing page's intro only |
| Member summary strip ("Profile Summary") on the brand gradient | 698 | `4718:107145`, `11417:157136` | 1132 x 125, radius 10, G1a, avatar 64 ringed white, name 20/700 white, "RAMA Eligible" with a green dot, four label/value pairs in white, hard underline shadow | **have, differs**: **aligned in this task**: our MemberSummary takes `bg-gradient-brand` with white text |
| Hero banner "Apply for Services" | 34 | `3751:76064` | G3 radial, radius 8, 1084 x 147, title 25/34/800 white, one line, an illustration of hands with a form spilling over the top | **have, differs**: G3 is now `gradient-hero`, allowed as a landing page's intro; the hand illustration is not in our set |
| Promotional banner ("Voluntary Scheme") | 29 | `3539:56028` | G6, 1132 x 147, title 18/700 white, one line, translucent button with a gradient edge, coins illustration at the right | **missing** as a component. `gradient-promo` exists; next builder: a promo card (title, line, one action, illustration slot) |
| Stepper rail ("Progress_steppers", "Component 3/Default") | 1,689 + 1,935 | `3844:44712` | rail card, step rows 40 high radius 6, current `#F9F8FD` | **have, differs** (V2 row 23) |
| Upload row with document icon and trash (in "Input & Dropdown") | 24 | `3850:47819` | bulk document 24, name, trash 24 | **have, differs** (`document-item`) |
| Table (Table Cell, Table Header, Pagination) | 2,317 cells, 23 headers, 22 paginations | `3850:47694`, `3850:48812` | cells 72 high, header `#F9F9FB`, pagination numbers 40 | **have, differs**: ours has no header fill band (`DESIGN.md` Type) |
| Card radio selection | 64 | `3851:85047` | a card with a radio, title and description | **have, same** (Radio card) |
| Tab checkbox (segmented chips "This Month / 4 Months") | 75 | `3844:76747` | chips 28 high with a check circle, radius 8 | **have, differs** (SegmentedControl, no check) |
| Language selector | 528 | `3844:44786` | globe 24 + "English" + chevron 16, Sofia Pro | **have, differs** (LanguageSwitcher, DM Sans) |
| Breadcrumbs (text buttons) | 38 | `5660:156861` | 16/500 `#637083`, current bold indigo | **have, differs** (V2 row 22) |
| Chart cards ("Chart - Users with no Benefits") | 101 | `3844:76726` | white card radius 10, title, legend chips, lines | **have, differs** (Chart) |
| Help button (round, bottom right, 0 0 45 0.34 shadow) | 485 | `3859:90425` | 52 disc, indigo, close or help glyph | **missing**. Next builder: a floating help button that opens the support panel (2.1) |
| Support chat ("File a claim" guided questions) | 1 board, 20 list items | `4801:115053` | questions as bot messages, answers as chips, a field with Continue | **missing** (next builder) |
| Scroll bar (custom) | 26 | `3850:47820` | | not adopted (native scroll; our ScrollArea) |
| Card with "Valid Thru" (payment card face) | 7 | `4718:106634` | | **missing**; one flow (payment method) |
| OTP timer and slots | 2 + 2 | `1133:12503` | | **have, same** (OTP input) |
| Full-length avatar list | 59 | `4818:123712` | | **have, differs** (AvatarGroup) |

Not read in detail: the 24 phone screens of "Responsiveness view" beyond their gradients and icons; the 34 screens of the marketing page `12102:149372` (a public landing page, 11 one-off gradients).

## 3. Decisions for the owner

1. The full-page sign-in background (G7, 83 layers) is a second sign-in look beside the deep panel (G2). Our sign-in page is a brand panel (G2, `gradient-brand-deep`) beside the form. Adopt G7 too (a third indigo gradient), or keep one?
2. The top bar: Figma puts the brand gradient on every top bar (433 screens). Ours stays white (G3), so the one gradient surface of a page is the member summary, a landing page's intro or a promo card. Keep?
3. Modal radius: Figma 10 on 93 panels; ours now `radius-lg` 12 (the nearest token). Drawers keep 16.
4. Tooltip kinds: not found on FRONT OFFICE (2.2). Where are they drawn?

## 4. What G7 applied (for the record)

- Tokens: `neutral-75` `#f4f5f8` and `bg-canvas` on it; `brand-blue` `#4933ff` and `bg-brand-accent`; `border-focus-inverse`; `shadow-control` and `shadow-subtle` on Figma's "Shadow/xs" and "Drop Shadow"; `bg-scrim` `#101828b3` with `scrim-blur` 8px; seven gradient tokens (G1, G2, G3, G4, G4a, G5, G6). Figma values in `tokens/figma.json`, changes and dark values in `tokens/PROPOSALS.md` section 22.
- Components: MemberSummary on `bg-gradient-brand`; Badge `radius-sm`; Modal `radius-lg`, padding 24, the modal wash (red on an error tone), blurred scrim, `celebrate` confetti on a success result; Drawer's scrim blurred; Icon `twotone`; Button leading icons bulk (arrows linear); SideNavigation item icons bulk; Top bar search and SearchField glyph two-tone.
- Not built here (next builder, from sections 2.2, 2.3, 2.6, 2.7): the side-menu promo card, tooltip and popover kinds, email template, SMS preview, the hero banner block, the promotional card, the floating help button and support chat.
