# IMISANZU "design system V2" against the coded RSSB design system

- Figma file: `IMISANZU` (`F1tX8Qw1e3zbrN1VJxX3jI`), linked node `11417:180703`
- Our side: `/Users/ariga/Documents/rb-design-system` as it stood on 2026-11-30 (specs regenerated 16:32, `tokens/tokens.json` dated Nov 28)
- Audit date: 2026-11-30. Read-only. Nothing in Figma or in the repo was changed except this file and the PNGs in `reference/imisanzu-v2/`.

## 0. Read this first: the link does not point at a design system

1. **The linked node is a banner, not a library.** `11417:180703` is a GROUP, 1054 x 147: the "Apply for Services" hero banner. It holds 2 frames, 1 group, 2 text layers and 2 vector images. It holds **0 components and 0 component sets**.
2. **Where it sits.** Page `FRONT OFFICE` (`611:3102`) > section "Services ( Pension) - Pension for Re-employed Pensioner" (`10447:92481`) > screen "Pension Volontaire" (`11417:180605`, 1440 x 1311) > card `11417:180699` > the banner.
3. **The IMISANZU file has no design-system page.** Its 12 pages are: Thumbnails, FRONT OFFICE, BACK OFFICE - FINAL, BACK OFFICE - DRAFT, LANDING PAGE, ---, DRAFT, IDEATION, UX AUDITING, ---, DOCUMENTS, FLYERS. One old "Colors" frame with a "Design System Header" sits on DRAFT (`534:580`); it was not treated as V2.
4. **The components on these screens come from the team's library file** `Design System` (`wXMuCSXqDHWSS7UnEGMVko`), the file audited on 2026-11-25 (`audit/audit.md`). Evidence: the layer ids inside the instances are that file's ids (Button label `354:1534`, badge text `354:1860`, input `374:4362`). I listed that file's pages today: the same 71 pages, **no page named V2**.
5. **The library masters cannot be opened from here.** In the IMISANZU file a component set answers as an empty stub (`981:6061` "Button": 5 boolean properties, 0 children; variant `981:6221`: 0 children). So variants and states that no screen uses could not be read.

**What this audit therefore calls "V2":** the design language as it is applied on the batch of screens the link points into. That is the 97 screens, 1440 wide, with ids `11417:*` that are direct children of section `10447:92481`. If the team has a real V2 library page, this report is not an audit of it; see action 1 in section 7.

**How it was read**

| Step | Coverage |
|---|---|
| Node data for the whole section `10447:92481` (3,036,047 characters) | Read by script, not line by line: 36,800 nodes parsed |
| The 97 screens | 18,143 nodes: 8,342 frames, 4,431 text, 2,208 vector images, 1,617 groups, 1,207 instances, 137 lines, 103 ellipses, 98 rectangles. 2,439 nodes point at a component (icons are returned as vector images): 1,553 on 13 non-icon components, 886 on 21 icon sets |
| Screen `11417:180605` (the one holding the link) | Read line by line |
| One instance of every component variant in use | Read line by line (ids in section 1.2) |
| Renders | 32 PNGs in `reference/imisanzu-v2/`. I opened 11: 7 screens and 4 close-ups (named in section 8). The other 21 were rendered for the owner and not opened; no claim below rests on them |
| Cross-check | Section "Occupational hazard – Survivor's guest portal" (`12001:161577`, 2,964 nodes) and frame `12102:149372`: same font, same `#3725C7`, same library components |

**Could not inspect, and why**

- Library masters, so the full variant and state matrix of Button, Input, Checkbox, Badge, Avatar, Side Bar: stubs only (point 5). Hover, pressed, error and most disabled states are **not read**.
- Variable collections, modes and aliases: the tool returns resolved values and the names of styles only.
- Phone and tablet layouts: section "Responsiveness view" (`10447:109175`) was not opened.
- The email template (`11417:178762`, 2474 wide) and the 27 modal frames other than `11417:157398`: counted and measured by script, not looked at.
- Data tables, stat cards and table toolbars: none of the 97 screens has one, so our updated `table`, `table-toolbar` and `stat-card` specs have nothing to be compared with.

---

## 1. What V2 contains

### 1.1 Foundations (as used on the 97 screens)

**Colour.** Counts are layers. Style names are given where a layer uses one; almost none do.

| Role | Values (count, example node) |
|---|---|
| Text | `#FFFFFF` (1,006, `11417:157171`), `#637083` (884), `#10161D` (385, `11417:157155`), `#2A2F4E` "Navy" (295, `11417:160209`), `#3725C7` (285), `#838AA2` "Dark Grey" (281, `11417:160210`), `#97A1AF` (205, `11417:157158`), `#344054` "Gray/700" (180), `#141C24` (177, `11417:157272`), `#F2F4F7` (99), `#000000` (70, `11417:157409`), `#F9F9FB` (60), `#707F8A` "Grey" (54, `11417:157607`), `#F20D0D` (54), `#15A65E` (16), `#CC8801` (12), `#E4E7EC` (10), `#4C3BCD` (1), `#C20A0A` (1). 19 values |
| Fills | `#FFFFFF` (705), `#E4E7EC` (282), `#4933FF` (276, `11417:157164`), `#3725C7` (238), `#F9F9FB` (209), `#15A65E` (177), `#EBE9F9` (112), `#F4F5F8` page (97, `11417:157145`), `#F20D0D` (97), `#F2F4F7` (72), `#F9F8FD` (46, `11417:157650`), `#FFECCD` (12), `#FCF1F1` (6), `#D1F9E5` (3), `#FFF6E6` (2), `#FFE3B4` (2), `#FFA204` (2), `#D7D3F4`, `#BAF5D8`, `#1ADF7D`, `#F9F5FF` "Brand/50" (1 each). 40 values with the gradients |
| Gradients | 9. Top bar `linear-gradient(0deg, rgb(64,35,255) 0%, rgb(44,30,159) 100%)` (194, `11417:157198`); page wash `linear-gradient(180deg, rgb(175,168,233) 0%, #FFFFFF 24%)` (98); nav promo `180deg rgb(62,53,180) → rgb(54,44,189)` (97); sign-in panel `180deg rgb(25,25,112) → rgb(44,30,159)` (82); hero `radial-gradient(rgb(0,115,170) 0% … rgb(46,49,146) 100%)` (10, `11417:157221`); 4 more used 1 to 20 times |
| Strokes | `#E4E7EC` (619), `#3725C7` (148), `#CED2DA` (143), `#D1F9E5` (97), `#F2F4F7` (29), 7 more used 1 to 3 times. 12 values |
| Scrim | `rgba(16,24,40,0.7)` with `blur(8px)` "Background blur/md" on all 27 modal frames (`11417:157398`) |

**Type.** 4,075 text layers with a readable style. Families: DM Sans (3,978), Sofia Pro (97, the language selector `11417:157212`). 89 different family / weight / size / line-height combinations. Only 3 named text styles are applied: `Body/Caption Bold` (291), `Navigation/Nav Small` (97), `Mobile/Body/Content Bold` (96).

| Size / line height / weight | Count | Example |
|---|---|---|
| 14 / 20 / 700 | 784 | `11417:157194` |
| 14 / 16 / 500 | 263 | `11417:160210` |
| 14 / 16 / 600 | 209 | `11417:157644` |
| 16 / 24 / 500 | 193 | dropdown option |
| 12 / auto / 700 | 144 | `11417:157665` |
| 18 / auto / 700 | 119 | `11417:157177` |
| 12 / 20 / 500 | 117 | `11417:157191` |
| 10 / 20 / 600 | 98 | nav promo button |
| 19.08 / 16.62 / 700 | 97 | avatar initials |
| 14 / 13 / 700 | 97 | `11417:157155` |
| 10 / 12.01 / 600 | 97 | `11417:157158` |
| 8 / 5.82 / 900 | 97 | `11417:157171` |
| 16 / auto / 400 | 97 | `11417:157178` |
| 17 / 32 / 700 | 97 | `11417:157184` |
| 20 / 27 / 700 | 97 | `11417:157188` |
| 25 / 34 / 800 | 10 | hero title `11417:180709` |

Sizes in use (18): 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19.08, 20, 21, 22.5, 25, 29.64, 34, 40. Weights: 400 (333), 500 (1,048), 600 (668), 700 (1,913), 800 (15), 900 (98).

**Spacing.** Auto-layout gap, 44 values: 8 (2,418), 10 (677), 24 (612), 16 (558), 2 (403), 6 (391), 32 (206), 11 (179), 4 (149), 7 (126), 12 (125), 19 (113), 13 (103), 31 (91), 20 (77), 26 (74), 48 (66), 14 (63), then 26 more, among them 4.3636 (97) and one negative, -41 (13). Padding, 60 values: 24 (220), 10 14 (204), 7.0448 16 7.0448 8 (194), 8 16 8 8 (193), 10 10 10 8 (124), 8 16 (119), 28 (82), 18 (54), 16 (51), 14 (45).

**Radius.** 23 values: 8 (1,009), 6 (411), 10 (371), 7.0448 (291), 100 (273), 5 (106), 41 (97), 54.96 (97), 8.1622 (96), 4689.4 (86), 0 16 16 0 (83), 1000 (80), 24 (58), 66.67 (39), 49 (36), 11 (35), 4 (10), 12 (5), 21 (4), 9 (1).

**Shadows.** 20 recipes, 3 with a name: "Drop Shadow" `0 4 30 0 rgba(21,25,49,0.05)` (291), "Shadow/xs" `0 1 2 0 rgba(16,24,40,0.05)` (250), "Drop Shadow/2" `0 2 4 0 rgba(39,39,39,0.1)` (1). Unnamed: `0 0 21 0 rgba(21,25,49,0.03)` (218), `0 0 45 0 rgba(0,0,0,0.34)` (110), `0 4 0 0 rgba(50,25,213,0.65)` (97), `0 0 0 3.25 rgba(21,166,94,0.54)` (80), 13 more.

**Stroke width.** 1 (597), 1.0203 (109), bottom-only 1 (102), 0.7647 (97), left-only 3.0608 (96), 0.6667 (39), 2 (4), 3 (3), 9 (3), 1.5 (1).

**Icons.** Iconsax ("vuesax"), 21 icon sets instanced, in three styles: Bulk, Linear, TwoTone. Sizes 15, 16, 18, 20, 24. `Arrow_Square_Down` exists as two different sets (`2802:33445`, 21 uses; `710:4237`, 1 use).

**Grid and shell.** Frame 1440. Top bar 72 high (`11417:180658`). Side bar 250 wide (`11417:180674`). Content column 1132 wide, starting at x 274 (`11417:180675`) or x 261 (`11417:180699`) on the same screen. No layout grid is defined on the frames (none returned).

### 1.2 Components

34 components: 12 backed by the library, 22 drawn by hand on every screen. The RSSB logo (`981:6420`, 194 instances) is an asset and is not counted.

**Library components (instances)**

| # | Component (set id in this file) | Instances | Variants and sizes in use | Node read |
|---|---|---|---|---|
| 1 | Button (`981:6061`); properties Type, Size, State + booleans With Right Icon, With Left Icon, With Text, Tags, Loading button | 215 | Tertiary / Small / Default (97); Primary / Medium / **Loading** (56); Secondary / Medium / Default (45); Secondary / Small / Default (9); Outlined / Small / Default (4); Primary / Large / **Loading** (4) | `11417:157195`, `157647`, `157646`, `157524`, `164039`, `164394` |
| 2 | Text button, set "button" (`3751:71682`), State=Default | 30 | used as breadcrumb items | `11417:157777` |
| 3 | Input, set "Component 4" (`5344:111516`), Type=Input fields | 41 | State Default (39), Focused (1), Disabled (1) | `11417:157613`, `181751`, `173796` |
| 4 | Dropdown: "Input dropdown menu" (`981:8341`) + "Input dropdown/menu item" (`981:8276`) | 30 + 180 | item State=Default, Supporting text=False, Type=Default | inside `11417:157613` |
| 5 | Checkbox (`844:6118`, base `233:15447`), Type=Checkbox, Size=md | 32 | unchecked (31), checked (1) | `11417:163121`, `159581` |
| 6 | Radio (same set, Type=Radio, Size=md) | 14 | unchecked (12), checked (2) | `11417:158347`, `170573` |
| 7 | Check circle (same set, Type=Check circle, Size=sm, Checked=True, **State=Focused**) | 80 | one look | `11417:158139` |
| 8 | Badge (`11608:170592`), Filled=False, Size=Small | 17 | Warning (12), Success (4), Destructive (1) | `11417:161345`, `161715`, `159577` |
| 9 | Base Avatar (`1027:4674`), Type=Letter, Size=Huge | 86 | one size | `11417:157150` |
| 10 | Side Bar (`1552:18908`, "Side_Menu - Expanded") with menu-item (`1552:12177`: Type=Default 291, Type=Focused 96) | 83 | expanded only | `11417:180674` |
| 11 | Modal / Assets / Close (`629:3842`), Size=Large | 118 | drawn at 16, 17, 19, 20, 25 and 27 | `11417:157406` |
| 12 | Icons (21 sets) | 886 | Bulk, Linear, TwoTone | see 1.1 |

**Hand-built patterns (plain frames, no component)**

| # | Pattern | Node | What it is |
|---|---|---|---|
| 13 | Top header bar | `11417:180657` | full-width indigo gradient bar: logo, "My Applications" button, language selector |
| 14 | Language selector | `11417:180669` | globe 24, "English", chevron |
| 15 | Page title strip | `11417:180606` | title and one line under it on every screen |
| 16 | User chip | `11417:180608` | avatar, name, status dot and word, chevron |
| 17 | Notification bell with count | `11417:180623` | round indigo button with a red count |
| 18 | Alert banner (warning) | `11417:180676` | icon, title, text, button |
| 19 | Success banner | `11417:174208` | green wash, title, text, close |
| 20 | Hero banner (**the linked node**) | `11417:180703` | gradient panel with title, text and an illustration |
| 21 | Service link cards | `11417:180753` | three columns: title, text, small link |
| 22 | Breadcrumbs | `11417:157776` | text buttons with a chevron |
| 23 | Stepper (vertical rail; horizontal on `11417:174040`) | `11417:157649` | steps of a wizard |
| 24 | Section title | `11417:163002` | title and one line, layer "Page / Header / Title" |
| 25 | Upload card | `11417:157614` | named document, hint, "Upload image" button |
| 26 | Description list | `11417:161699` | label over value |
| 27 | Record header | in `11417:161591` | avatar, name, three facts, main action |
| 28 | Card / panel | `11417:180699`, `11417:157604` | white bordered container |
| 29 | Modal | `11417:157398` | scrim and panel |
| 30 | Switch | `11417:178746` | on state only |
| 31 | Summary panel | in `11417:174040` | "Declaration Summary" |
| 32 | Round icon button | in `11417:181609` | 20 x 20 lavender circle (edit, close) |
| 33 | Text link with circle arrow | `11417:180759` | "View Services" |
| 34 | Nav promo card | `I11417:180674;1636:129759` | "Want to go further?" at the foot of the side bar |

States seen at all: Input Default / Focused / Disabled; Checkbox and Radio checked / unchecked; menu item Default / "Focused". No hover, pressed, error or loading look appears on any of the 97 screens.

---

## 2. Foundations: where we do not align

30 rows: 4 same, 21 different, 2 missing on our side, 2 missing in V2, 1 not read. Contrast is WCAG 2.x, text on the stated background.

| # | Item | V2 | Ours | Verdict | Note |
|---|---|---|---|---|---|
| 1 | Brand primary | `#3725C7` | `primary-600` `#3725c7` (`bg-primary`, `text-link`) | same | |
| 2 | Brand tint | `#EBE9F9` | `primary-50` `#ebe9f9` | same | |
| 3 | Second brand blue | `#4933FF` on 276 layers (top-bar button `11417:180664`, bell, promo button) | none | missing on our side | Not in the team's own palette either. White on it is 6.56:1. Keep ours: one primary |
| 4 | Neutral ramp | `#F9F9FB`, `#F2F4F7`, `#E4E7EC`, `#CED2DA`, `#97A1AF`, `#637083`, `#10161D` | `neutral-50` to `neutral-900`, same values | same | |
| 5 | Page background | `#F4F5F8` (`11417:157145`) | `bg-page` `#ffffff`, `bg-subtle` `#f9f9fb` | different | `#637083` text on it is 4.61:1 |
| 6 | Primary text | 4 near-blacks: `#10161D`, `#141C24`, `#000000`, `#2A2F4E` | `text-primary` `#10161d` | different | All pass (13.00:1 or more). One is enough |
| 7 | Secondary text | `#637083` 5.03:1, `#344054` 10.46:1, `#707F8A` **4.12:1**, `#838AA2` **3.43:1**, `#97A1AF` **2.61:1** (all on `#FFFFFF`) | `text-secondary` `#414e62`, `text-muted` `#637083` | different | Three of five fail 4.5:1. Keep ours |
| 8 | Success | text `#15A65E` on `#FFFFFF` **3.16:1** (`11417:161744`); on `#D1F9E5` **2.77:1** (`11417:161715`) | `text-success` `#0d703f` on `bg-success-subtle` `#e8fcf2` | different | Same primitives, weaker pairing in V2 |
| 9 | Warning | text `#CC8801` on `#FFECCD` **2.56:1** (`11417:161345`); banner `#FFF6E6` with `#FFE3B4` edge | `text-warning` `#805102` on `bg-warning-subtle` `#fff6e6` | different | `#CC8801` is also 1 step off the palette's `#CC8203` |
| 10 | Error | text and required mark `#F20D0D` on `#FFFFFF` **4.34:1**; badge `#C20A0A` on `rgba(254,231,231,0.98)` 5.33:1 | `text-error` `#c20a0a` | different | |
| 11 | Control border | input `#E4E7EC` on `#FFFFFF` **1.24:1**; checkbox `#CED2DA` **1.52:1** | field `border-strong` `#637083` (decision D-F7, `audit/benchmarks/DECISIONS-forms.md`); checkbox `border-soft` `#ced2da` | different | Needs 3:1. Our checkbox edge has the same weakness |
| 12 | Scrim | `rgba(16,24,40,0.7)` + `blur(8px)` | `bg-scrim` `#10161d80`, no blur | different | |
| 13 | Gradients | 9 | none in product UI (`tokens/PROPOSALS.md` §15 covers one announcement stage) | missing on our side | On purpose |
| 14 | Font family | DM Sans + Sofia Pro (97 layers) | DM Sans | different | Sofia Pro is a licensed font used for one word |
| 15 | Font weights | 400, 500, 600 (668), 700, 800 (15), 900 (98) | 400, 500, 700 | different | |
| 16 | Type scale | 18 sizes, 89 combinations, 3 styles applied | 22 styles (`tokens.json` type groups) | different | |
| 17 | Body styles | 14/20/700 (784), 16/24/500 (193), 16/24/400 (53), 14/20/400 (4) | `caption-bold`, `content-accent`, `content-regular`, `caption-regular` | same | These four match exactly |
| 18 | Small text | 12 px (541 layers), 10 px (390), 8 px (97) | smallest are `label-sm` 12/16/500 and `label-xs` 10/16/700 | different | 8 px and body copy at 10 px have no place in ours |
| 19 | Spacing | on our scale: 8, 24, 16, 2, 32, 4, 12, 48. Off it: 10 (677), 6 (391), 11 (179), 7 (126), 19 (113), 13 (103), 31 (91), 20 (77), 26 (74), 14 (63) | `space-0` to `space-64`: 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64 | different | |
| 20 | Radius | 8 (1,009), 6 (411), 10 (371), 5 (106), 24 (58), 11 (35), 4, 12, plus fractions | 4, 8, 12, 16, full | different | 8 is the shared control radius |
| 21 | Control shadow | "Shadow/xs" `0 1 2 0 rgba(16,24,40,0.05)` | `shadow-control` `0px 1px 2px 0px #10161d0d` | different | Same shape; base colour `#101828` against `#10161D` |
| 22 | Panel shadow | "Drop Shadow" `0 4 30 0 rgba(21,25,49,0.05)`; 20 recipes in all | `shadow-subtle` `4px 4px 30px -10px #10161d0d`, `shadow-float` | different | |
| 23 | Focus ring | input: 1 px `#3725C7` border + `0 0 0 3px rgba(215,211,244,0.54)` = `#E9E7F9` on white, **1.22:1** (`11417:181751`) | `focus-ring-width` 2px in `border-focus` `#3725c7`, `focus-ring-offset` 2px | different | The halo alone would fail; the border change carries it |
| 24 | Stroke width | 1 plus fractions 1.0203, 0.7647, 0.6667, 3.0608 | `border-width` 1px | different | Fractions come from scaled layers |
| 25 | Icons | Iconsax Bulk, Linear, TwoTone at 15, 16, 18, 20, 24; bulk inside inputs and menu items | Iconsax linear at 16 / 20 / 24; bulk only standalone (`DESIGN.md` Iconography) | different | Same family |
| 26 | Shell measures | top bar 72, side bar 250, content x 274 or 261 | `sidenav-width` 272px; other shell measures not read | different | |
| 27 | Control heights | buttons 28, 36, 40, 42, 44, 50, 52; inputs 44 and 47 | `control-sm/md/lg-height` 36 / 40 / 48 | different | |
| 28 | Breakpoints | not read (section `10447:109175` not opened) | 640, 768, 1024 | not read | |
| 29 | Dark theme | none | proposed values for every colour token | missing in V2 | |
| 30 | Motion | none | `duration-fast` 150ms, `ease-standard` | missing in V2 | |

---

## 3. Components: where we do not align

34 rows: 0 same, 4 close, 28 different, 2 missing on our side.

| # | V2 | Ours | Verdict | Exact differences | Recommendation |
|---|---|---|---|---|---|
| 1 | **Button.** Radius 8, gap 8, label 14/20/700. Primary Medium: 40 high, padding 8 16, fill `#3725C7`, label `#F9F9FB`, Shadow/xs. Secondary Medium: 40, fill `#F2F4F7`, label `#3725C7`. Small: Secondary **28** (padding 4 16), Tertiary **36** (padding 8 16 8 0, underlined white label), Outlined **42** (padding 11 16, fill `#F9F9FB`, edge `#E4E7EC`, label `#10161D`). Large: **44**, padding 8 24, label 16/20 | `button`: sm 36, md 40, lg 48; padding-x 16; radius 8; labels 14/20/700 and 16/24/700 (lg); primary `#3725c7` / `#ffffff`; secondary `#f2f4f7` / `#3725c7`; outline `#ffffff` + `#ced2da` + `shadow-control`; 8 variants; 6 states | close | Medium matches (label `#F9F9FB` against `#ffffff`, and the shadow, apart). Small has three heights. Large is 44, ours 48. No focus, hover or pressed look seen | keep ours (one height per size; 48 sits on the 8 grid) |
| 2 | **Text button.** Padding 10 24 10 0, radius 49, label 16/auto/500 `#637083` | `link`, `breadcrumbs` | different | Ours: 14/20 or 16/24 bold in `text-link`, focus ring, no fixed padding | keep ours |
| 3 | **Input.** Label 13/20/500 `#637083`. Required mark: a red "." at 34 px (50 inputs) or "*" at 12 px (2). Default box: about 47 high (75 − 20 − 8), padding 14, radius **10**, 1 px `#E4E7EC`. Focused box: **44** high, padding 10 14, radius **8**, 1 px `#3725C7` + 3 px halo. Disabled: 44, fill `#F2F4F7`, value 15/800. Placeholder 14/400 `#707F8A` | `input` + `field`: 36 / 40 / 48; padding-x 12; `radius-md` 8; 1 px `border-strong` `#637083`; label `caption-medium` (sm) or `content-accent` (md, lg); text `content-regular`; placeholder `text-muted`; states default, hover, focus, error, disabled, read-only; "(Optional)" in words, never an asterisk (`specs/input.md` rule 3) | different | Height 44 / 47 against 40; edge 1.24:1 against 5.03:1; the box changes size and radius between Default and Focused; red-dot mark against words; no error or read-only look seen | keep ours (contrast of the edge and placeholder; D-F3, D-F7) |
| 4 | **Dropdown.** Menu 320 wide, radius 10, 1 px `#E4E7EC`, padding 4 2. Option padding 10 14, 16/24/500 `#344054` (44 high) | `select`: trigger 36 / 40 / 48; options `content-regular` 16/24/400, padding 8, `rounded-md`; `menu-max-width` 320px | different | Width matches. Radius 10 against 8; option weight 500 against 400; `#344054` is off palette | keep ours |
| 5 | **Checkbox.** 20 x 20, radius 6. Off: `#FFFFFF` + 1 px `#CED2DA`. On: fill `#EBE9F9` + 1 px `#3725C7` | `checkbox`: md 20, sm 16; off `bg-surface` + `border-soft` `#ced2da`; on solid `bg-primary` `#3725c7` (D-F12); radius `radius-sm` 4 | close | Off look matches. On: tinted against solid. Radius 6 against 4 | keep ours (a solid mark reads at a glance) |
| 6 | **Radio.** 20 x 20 round, same colours as the checkbox | `radio`: md 20, sm 16; on solid `bg-primary` | close | Same as row 5 | keep ours |
| 7 | **Check circle.** 15 x 15 `#15A65E` disc with a `0 0 0 3.25px rgba(21,166,94,0.54)` halo, variant State=Focused | no standalone component; the complete mark of `stepper` and `task-list` | different | V2 uses a focus state as a permanent decoration | keep ours |
| 8 | **Badge.** Small: padding 4 8 (one at 4 16), radius **8** (Warning, Destructive) or **4** (Success), text 10/18/600 or 12/20/600. Fills and text: `#FFECCD` / `#CC8801`; `#D1F9E5` / `#15A65E`; `rgba(254,231,231,0.98)` / `#C20A0A` | `badge`: sm padding 8 x 2, md 12 x 4; `radius-sm` 4; `caption-medium` 14/20/500; neutral, primary, success, warning, error with dark text on a tint | different | Text 10 to 12 px against 14; two radii inside one set; two of three text pairs fail 4.5:1; used for a sentence-long notice (`11417:161345`) and a form error (`11417:159577`) | keep ours |
| 9 | **Avatar.** "Huge" drawn at 44.57, fill `#E4E7EC`, initials 19.08/16.62/700 `#637083` | `avatar`: 16, 24, 32, 40, 48, 64; `bg-avatar` `#e6e7f7`, `text-avatar` `#3725c7` | different | Size off any step; grey against brand tint | keep ours |
| 10 | **Side bar.** 250 wide, white, radius 0 16 16 0, shadow `0 0 21 0 rgba(21,25,49,0.03)`, starts under the top bar, no logo. Item 32 to 34 high, padding 7.0448 16 7.0448 8, bulk icon 18, label 14/20/700 `#637083`. Current item ("Type=Focused"): fill `#EBE9F9`, 3.06 px left bar `#3725C7`, label `#3725C7`. Collapse arrow on every screen | `side-navigation` (re-read today): 272 wide, full height, flush to the window, no margin, border or radius, `bg-subtle` fill, starts with the RSSB logo (`SideNavigationHeader`); items with a 20 linear icon, `text-secondary`, hover `bg-muted`, current `bg-primary-subtle` + `text-link`; collapse only in staff tools; footer holds Settings, Support and the UserChip | different | Floating rounded white card against a flush tinted panel; logo in the top bar against logo in the menu; bulk 18 icons against linear 20; left bar on the current item; item height under 40 | owner to decide (is the member portal's menu a flush tinted panel with the logo, as our rule 1 now says, or V2's white rounded card under an indigo bar?) |
| 11 | **Modal close.** Grey disc, 16 to 27 across (20 on the modal `11417:157406`) | close button inside `modal` | different | Target under 24 in 5 of 6 sizes | keep ours |
| 12 | **Icons.** See foundations row 25 | `icon` | close | Same family; bulk inside controls; 15 and 18 sizes | keep ours |
| 13 | **Top header bar.** 1440 x 72, indigo gradient, padding 16 33 16 40, logo 37.54 x 34, a "My Applications" button (padding 12 24, radius 6, `#4933FF`, 14/20/700) and the language selector | `top-bar`: `bg-surface` with a bottom `border-default` line; notifications, search trigger; no page actions (rule 5, "Page actions stay in the page", `specs/top-bar.md`); a restyled indigo bar is a bad example in the same file | different | Colour, the logo's place, and an action in the bar | owner to decide (indigo brand bar for the member portal, or our white bar?) |
| 14 | **Language selector.** Globe 24, "English" in Sofia Pro 14/16/500, chevron 16 | `language-switcher`: menu or inline, ghost or outline trigger | different | Second font family | keep ours |
| 15 | **Page title strip.** White, 92 high, 1 px bottom line `#E4E7EC` + shadow; title 18/auto/700; one line under it 16/auto/400 `#637083`, on every page ("Services / Here is a list of services you can apply to.") | `page-header` (re-read today): title `feature-bold` 24/32; `hideTitle` on every page reached from the menu; no description by default; no line under the header | different | V2 repeats the menu item as a visible title with a filler sentence and a rule. The same sentence is on the Profile page under "Personal Information" (seen in `screen-profile.png`) | keep ours (rules 0, 3 and 7 of `specs/page-header.md`) |
| 16 | **User chip.** Pill `#F9F9FB`, radius 41, padding 4 6; name 14/13/700; dot 6.12 `#15A65E` + "RAMA Eligible" 10/12.01/600 `#97A1AF`; chevron disc 29 | `user-chip`: `control-lg-height` 48, `bg-surface`, `border-soft`, `radius-full`; name `caption-bold`, second line `caption-regular` | different | Second line 10 px at 2.61:1; sits in the page strip, ours in the menu footer | keep ours; see section 4 for the status dot |
| 17 | **Notification bell.** Disc 26.36 `#4933FF`; count "4" at 8/5.82/900 white on `#F20D0D` | `top-bar` `TopBarNotifications count`, `notification-center` | different | 8 px text at 4.34:1 | keep ours |
| 18 | **Alert banner.** Fill `#FFF6E6`, 1 px `#FFE3B4`, radius 12, padding 25 20; icon disc 48; title 18/700; text 12/19/500; button 50 high (padding 11 24) | `alert` warning: `bg-warning-subtle` `#fff6e6`, `radius-lg` 12, title `caption-bold`, text `caption-regular`, at most two `sm` Buttons | different | Fill and radius match. Title 18 against 14; text 12 against 14; button 50 against 36; off-scale padding | keep ours |
| 19 | **Success banner.** 655 x 80, green-to-white wash at 80% alpha, 2 px white edge, radius 21, glow, close 19 x 19; filler text "Lorem ipsum" | `alert` success (dismissible) or `toast` | different | Gradient, glow, radius 21 | keep ours |
| 20 | **Hero banner.** 1054 x 147, radial gradient `rgb(0,115,170)` to `rgb(46,49,146)`, radius 8; title 25/34/800 white; text 16/27/500 `#E4E7EC`; illustration | none | missing on our side | `#E4E7EC` on the gradient centre `#0073AA` is 4.20:1 | owner to decide (section 4, item 1) |
| 21 | **Service link cards.** 3 columns, gap 12, 1 px dividers; title 15/20/700 `#141C24`; text 12/21/500 `#637083`; link 10/18/600 | `card` (link card, chevron) | different | 15 px title is off every scale; link at 10 px | keep ours |
| 22 | **Breadcrumbs.** Text buttons 16/500 `#637083`, chevron 16; current page bold indigo (seen; values not read) | `breadcrumbs`: `caption-medium` 14/20, links `text-secondary`, current `text-primary` | different | Current page in the link colour reads as a link | keep ours |
| 23 | **Stepper.** Rail card 234 wide, padding 16, gap 12, `#F9F9FB`, radius 10. Step row padding 10 10 10 8, radius 6 (40 high). Current: fill `#F9F8FD`, label 12/700 `#3725C7`. Upcoming: label 12 px `#97A1AF` on white, **2.61:1**. Layers are named "Profile Summary" and "Component 3/Default" | `stepper`: vertical or horizontal; complete, current, upcoming; current label `content-bold` 16/24 (`docs/registry/ui/stepper.tsx` line 304; other label styles not read); rail 220 to 240 | different | Width matches our range. Labels 12 against 16; upcoming steps fail contrast; no "complete" look seen | keep ours |
| 24 | **Section title.** 16/27/700 `#141C24` + 12/28/400 `#637083` | `form-section` (values not read) | different | Line heights 27 and 28 fit no scale | keep ours |
| 25 | **Upload card.** Padding 16, gap 16, radius 8, 1 px `#E4E7EC`; title 14/24/600; hint 12/16/500; button 144 x 40, `#F2F4F7`, "Upload image" 14/16/600 | `file-upload`, `document-item` (`radius-lg` 12) | different | Hand-built button beside the library one; weight 600 | keep ours; see section 4, item 5 |
| 26 | **Description list.** Label 14/26/500 `#707F8A` (`11417:161701`) or 14/16/500 `#838AA2`; value 16/700 `#000000` or 14/16/600 `#2A2F4E` | `description-list`: label `caption-medium` in `text-secondary`, value `content-regular` in `text-primary`; stacked, inline, horizontal | different | Two versions of one pattern in V2; labels at 4.12:1 and 3.43:1 | keep ours |
| 27 | **Record header.** Avatar, name, three label/value pairs, button 52 high (padding 16, 16/20/700, `11417:161683`) | `page-header` record: Avatar xl, `feature-bold` title, one Badge, at most two Buttons | different | Button height off scale; avatar size not read | keep ours |
| 28 | **Card.** `#FFFFFF`, 1 px `#E4E7EC`; radius 11 with padding 19 24 (`11417:180699`), or radius 10 with padding 18 and a 1.0203 px edge (`11417:157604`) | `card` outline: `bg-surface`, `border-default` `#e4e7ec`, `radius-lg` 12 | different | Edge colour matches. Radius 10 and 11 against 12; off-scale padding; cards nested two deep on the linked screen | keep ours |
| 29 | **Modal.** Panel widths 412, 458, 500, 552, 848; radius 10; 2 px white edge; shadow `0 0 55 0 rgba(21,25,49,0.19)`; coloured wash behind the title; title 18/20/700 `#000000`; text 16/26/500 `#637083` | `modal`: 440, 576, 640, 800; `radius-xl` 16; `shadow-float`; `bg-scrim` | different | Five widths against four; radius 10 against 16; blur on the scrim | keep ours |
| 30 | **Switch.** 36 x 20, on = `#1ADF7D`, thumb 16 white | `switch`: md 40 x 20, sm 32 x 16; on = `bg-primary` (D-F12) | different | White thumb on `#1ADF7D` is 1.77:1; green means "on" by colour alone | keep ours |
| 31 | **Summary panel.** Upper-case labels, total in green (seen in `screen-pv-filing-contributions.png`; values not read) | `summary-total`: outline or highlight | different | Upper case breaks our sentence-case rule (`DESIGN.md` Writing) | keep ours |
| 32 | **Round icon button.** 20 x 20 `#EBE9F9` disc | `button` `iconOnly`: 36, 40, 48 | different | Target under 24 | keep ours |
| 33 | **Text link with arrow.** 10/18/600 `#3725C7` + 16 disc arrow | `link` sm `caption-bold` 14/20 with `arrow` | different | 10 px link, 18 high | keep ours |
| 34 | **Nav promo card.** 225 x 132, gradient, radius 8, hard shadow `0 4 0 0 rgba(50,25,213,0.65)`; title 14/20/700; text 10/16/500; button padding 6 15, radius 5, 10/20/600; close 16 x 16 | none | missing on our side | | owner to decide (section 4, item 2) |

---

## 4. What V2 has that we do not

Two components, then four smaller gaps.

| # | Item | Node | What it is for | Size of the job |
|---|---|---|---|---|
| 1 | Hero banner | `11417:180703` (the linked node; 10 uses of its gradient in the batch) | Opens a section of the member portal with a title, one sentence and an illustration | New component. Needs a rule for when a page may have one, an illustration slot, and a text colour that passes on the fill |
| 2 | Nav promo card | `I11417:180674;1636:129759` (on 97 of 97 screens) | A dismissible prompt at the foot of the side menu ("Start Contributing Voluntarily") | New variant: a promo slot in `side-navigation`'s footer, above the UserChip. Our footer today holds Settings, Support and the UserChip only |
| 3 | Status line with a dot in the user chip | `11417:180616` | Shows the member's standing ("RAMA Eligible") under the name | New variant of `user-chip` (a status dot before the second line) |
| 4 | An action in the top bar | `11417:180664` "My Applications" | A shortcut to the member's applications from every page | A pattern made of existing parts, but it contradicts `specs/top-bar.md` rule 5 ("Page actions stay in the page"): owner to decide |
| 5 | A named slot for one required document | `11417:157614` | "Work Cease Letter: upload it from your computer" inside a form step | A pattern made of existing parts (`document-item` + `file-upload`), or a new "to upload" status on `document-item` |
| 6 | Email notification template | `11417:178762` (not inspected) | The email sent to a member | New pattern, outside the web system today |

---

## 5. What we have that V2 does not show

97 components in the `DESIGN.md` Components table; 28 have a counterpart in section 3; 69 do not appear on the 97 screens.

- **Display (22):** accordion, avatar-group, carousel, chart, comment-thread, divider, document-viewer, empty-state, featured-icon, kbd, list-row-card, progress-bar, progress-circle, qr-code, skeleton, spinner, stat-card, table, table-toolbar, tag, timeline, video-player
- **Forms (22):** amount-input, combobox, date-picker, editable-card, error-summary, filter-bar, id-number-input, location-select, otp-input, password-strength, phone-input, photo-capture, rating, rich-text-editor, search-field, signature-pad, slider, slot-picker, tag-input, textarea, time-input, tree-view
- **Navigation (6):** bottom-navigation, pagination, section-nav, segmented-control, tabs, task-list
- **Overlay (6):** command-menu, drawer, dropdown-menu, hover-card, popover, tooltip
- **Layout (4):** action-footer, grid, scroll-area, skip-link
- **Patterns (7):** confirmation, error-page, form-wizard, lookup, master-detail, print-document, auth-layout
- **Actions (1):** button-group
- **Feedback (1):** toast

The 28 matched: alert, app-shell, avatar, badge, breadcrumbs, button, card, checkbox, description-list, document-item, field, file-upload, form-section, icon, input, language-switcher, link, modal, notification-center, page-header, radio, select, side-navigation, stepper, summary-total, switch, top-bar, user-chip.

---

## 6. Problems inside V2 itself

**Accessibility**

| # | Problem | Evidence |
|---|---|---|
| A1 | Text below 4.5:1 | `#97A1AF` on `#FFFFFF` 2.61:1: "RAMA Eligible" at 10 px on 97 screens (`11417:157158`) and the upcoming step labels at 12 px (at least 84 layers). `#838AA2` on `#FFFFFF` 3.43:1: 281 field labels at 14 px (`11417:160210`). `#707F8A` 4.12:1: placeholders and 14 px body (`11417:157607`). `#15A65E` 3.16:1: "Approved" (`11417:161744`). `#CC8801` on `#FFECCD` 2.56:1 (`11417:161345`). `#15A65E` on `#D1F9E5` 2.77:1 (`11417:161715`). `#F20D0D` on `#FFFFFF` 4.34:1 (error text, 14/600) |
| A2 | Control edges below 3:1 | Input `#E4E7EC` on `#FFFFFF` 1.24:1 (`11417:157613`); checkbox and radio `#CED2DA` 1.52:1 (`11417:163121`); switch track `#1ADF7D` on white 1.77:1 (`11417:178747`) |
| A3 | No focus style for buttons or links | No variant with a focus look is used on any of the 97 screens; the earlier library audit found none in the set either (`audit/audit.md` row 19). The input's halo is `#E9E7F9` on white, 1.22:1 |
| A4 | A focus state used as decoration | 80 instances of Check circle with State=Focused (`11417:158139`): a permanent green halo |
| A5 | Targets under 24 x 24 | Close 16 x 16 on the nav promo card (97 screens) and 19 x 19 on the success banner (`11417:174224`); round edit and close buttons 20 x 20 (`11417:181609`); "View Services" link 18 high (`11417:180759`); Check circle 15 x 15 |
| A6 | Text too small to read | 8 px count on the bell (97 screens); 10 px body in the nav promo card and the links; 390 layers at 10 px |
| A7 | "Required" shown by a red dot alone | A "." set at 34 px in `#F20D0D` on 50 inputs, with no word. On the focused input it sits on top of the label: "Bank n•ame" (`11417:181751`, seen in `input-focused.png`) |
| A8 | State by colour alone | Switch on = green, no mark; upcoming and current steps differ mainly by colour |

**Inconsistency between its own parts**

| # | Problem | Evidence |
|---|---|---|
| B1 | One button size, three heights | Size=Small is 28 (`11417:157524`), 36 (`11417:157195`) and 42 (`11417:164039`). Hand-built buttons add 40 and 50 (fixed: `11417:157639`, `11417:180689`) and 44 and 52 (padding plus a 20 line: `11417:180664`, `11417:161683`) |
| B2 | The loading variant is the default primary | All 60 library primary buttons are `State=Loading` with "Loading button" off (`11417:157647`, `11417:164394`). No `State=Default` primary is used anywhere in the batch |
| B3 | The input changes shape on focus | Default: about 47 high, radius 10, padding 14. Focused and Disabled: 44 high, radius 8, padding 10 14 (`11417:157613` against `11417:181751`) |
| B4 | Two required marks | "." at 34 px on 50 inputs, "*" at 12 px on 2 (`11417:173796`) |
| B5 | Badge radius | 8 on Warning and Destructive, 4 on Success, same set and size (`11417:161345`, `11417:161715`) |
| B6 | Badge used as a message | A form error (`11417:159577`) and a full-sentence notice (`11417:161345`) are badges |
| B7 | Two primaries | `#3725C7` (238 fills) and `#4933FF` (276 fills) for the same job |
| B8 | Four near-blacks, five greys for text | Foundations rows 6 and 7 |
| B9 | Type without a system | 89 combinations; 3 text styles applied on 484 of 4,075 layers; weights 600, 800 and 900 beside the three the library defines; a second family for one word |
| B10 | Off-grid values | 10 (677) and 6 (391) as gaps; radius 6 (411), 10 (371), 5, 11; fractions such as 7.0448, 8.1622, 1.0203 from scaled layers |
| B11 | Content column moves | Starts at x 274 and x 261 on the same screen (`11417:180675`, `11417:180699`) |
| B12 | The same icon twice | `Arrow_Square_Down` as `2802:33445` and `710:4237` |
| B13 | A hidden sign-in panel on every screen | A frame named "Authentication" on 97 of 97 screens; on `11417:180605` it sits at x 1496, outside the 1440 frame (`11417:180639`) |

**Naming**

| # | Problem | Evidence |
|---|---|---|
| C1 | Components with no name | Input is "Component 4" (`5344:111516`), its box "Component 3/Default"; the breadcrumb item is "button", lower case (`3751:71682`) |
| C2 | Names that say something else | Buttons and cards named "Progress_steppers" (194 layers, `11417:180664`); the page title named "Sub navigation" (123); "Profile Summary" names both the title strip and the stepper rail (144 layers, `11417:180607`, `11417:157649`); 25 modal panels named "Chart - Users with no Benefits"; the upload card named "Card Radio Selection"; 127 content frames named "User below 60 years with less than 15 years of contribution" (`11417:157604` is a form card); a 1440 bar named "Global_Header_1680px" |
| C3 | State names | The current menu item is `Type=Focused` (`1552:12176`); Checkbox mixes three controls in one set through `Type` |
| C4 | Property and value case | `Property 1=bulk`, `Property 1=Bulk`, `Type=Bulk`, `Style=Bulk`, `Style=TwoTone` across icon sets |
| C5 | Copy | "You're no eligible for Pension!" (`11417:157409`); "Adress"; "Lorem ipsum" in the success banner (`11417:174211`); Title Case buttons ("Update Life Certificate") |

---

## 7. Recommended order of work

1. Ask the team for the link to the V2 library itself: `11417:180703` is a banner on a product screen, and neither file has a V2 page.
2. Decide the member shell: V2's indigo top bar and white rounded menu, or our flush tinted menu with the logo and a white top bar (rows 10 and 13).
3. Decide the page title: V2 shows a title and a filler sentence on every page; our `page-header` now hides it on menu pages (row 15).
4. Send the team the contrast list (A1, A2): seven text pairs and three control edges fail, on hundreds of layers.
5. Decide the Hero banner: build it as a component with rules, or leave it out (section 4, item 1).
6. Decide the nav promo card and the top-bar action (section 4, items 2 and 4).
7. Keep our Button sizes 36 / 40 / 48 and ask the team to fix Small (28, 36, 42), Large (44) and the Loading-as-default variant (B1, B2).
8. Keep our Input and ask the team to fix the size jump on focus and the red-dot mark (B3, B4, A7).
9. Add the status dot to `user-chip` and a "to upload" slot for required documents, if the owner wants them (section 4, items 3 and 5).
10. Ask the team to snap type, spacing and radius to their own tokens and to add focus states before anything is called V2 (B9, B10, A3).

---

## 8. Renders

All in `reference/imisanzu-v2/` (gitignored). Opened and looked at: `screen-services-pension-volontaire.png` (`11417:180605`), `screen-first-time-application-step.png` (`11417:157534`), `screen-view-application.png` (`11417:161591`), `screen-services-modal.png` (`11417:157145`), `screen-profile.png` (`11417:179337`), `screen-pv-filing-contributions.png` (`11417:174040`), `screen-edit-bank-details.png` (`11417:181609`), `modal-not-eligible.png` (`11417:157399`), `input-focused.png` (`11417:181751`), `badge-warning.png` (`11417:161345`), `user-chip.png` (`11417:180608`).

Rendered, not opened: `linked-node-hero-banner.png`, `screen-existing-files-change-payment.png`, `screen-pv-set-reminder.png`, `screen-pension-services.png`, `screen-first-time-review-long.png`, five `button-*.png`, `input-default.png`, `input-disabled.png`, `badge-success.png`, `badge-destructive.png`, `checkbox-unchecked.png`, `radio-checked.png`, `check-circle-focused.png`, `alert-banner-warning.png`, `upload-card.png`, `header-my-applications-button.png`, `switch-on.png`.
