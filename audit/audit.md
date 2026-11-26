# RSSB Design System: Figma audit

- File: `Design System` (fileKey `wXMuCSXqDHWSS7UnEGMVko`), starting node `20:59` (page "💎 ARCHIVED 💎")
- Audit date: 2026-11-25
- Scope: read-only. Nothing in the Figma file was created, edited, renamed, moved or deleted.
- Evidence kept next to this file: `shots/` (12 screenshots), `raw/metadata/` (layer tree XML for all 71 pages), `raw/properties-panel-readings.json` (2,675 property-panel readings from 42 subtrees), `raw/get_variable_defs-19-63.json`.

## 0. How this was read, and what could not be read

**Access.** The Figma MCP account (`aristote.gahima@ist.com`) has a **View** seat on this file. The remote Figma MCP server (`create_session`, `get_metadata`, `get_variable_defs`, `use_figma`) refused every call with "you don't have edit access to this file", so `use_figma` (the only tool that can list variable collections, modes, scopes and aliases) could not be used at all. The browser account picker shows a third account, `aristote.gahima@rssb.rw`, as **Editor** on this file.

**What was used instead.**
1. The Figma desktop app's local MCP server (`127.0.0.1:3845`): `get_metadata` for all 71 pages (full layer trees with node ids, names and sizes) and `get_variable_defs` on the Colors page. After about 130 calls it returned "Rate limit exceeded, please try again tomorrow" for every tool, so per-component `get_variable_defs` and `get_design_context` were not possible.
2. The Figma web app in view-only mode, read through its **Properties** panel (the inspect panel viewers get). A read-only script clicked layer rows and copied the panel text for every node in 42 subtrees: 2,675 readings covering layout (width, height, padding, gap, radius, border), fills and strokes with their variable names, typography (family, weight, size, line height, letter spacing, text style name when one is applied), effects (with style name when one is applied) and component properties. Hovering a variable chip in that panel shows its resolved value, which is how the numeric variable values in section 2 were read. The local styles list comes from the same panel with nothing selected.

**Node ids.** All ids are copied from Figma. An id written as `123:456(child)` means a layer inside an instance, which Figma does not give its own URL id; the id is that of the nearest selectable parent layer. Values are copied exactly as the panel shows them, including its units (`px`, `%`) and its upper-case hex.

**Could not be read (listed again where relevant):**
- Variable **collections, mode names, per-mode values, aliases and scopes**. The view-only panel shows the variable name and the value it resolves to on that node only. One case shows two different values for the same name (see #1 in section 8), which might be a second mode or a second variable with the same name; I cannot tell which.
- Style descriptions, and the font family and weight of text style `Body/Highlight Medium` (only its list entry `18/120` is visible; no node on the Typography page uses it).
- Component property **types**. Booleans are inferred from `true`/`false` values. Text and instance-swap properties cannot be told apart in the view-only panel, and no non-boolean, non-variant property was seen.
- **Detached instances.** The view-only panel does not say whether a frame was detached from a component. Frames whose names match component names are listed as suspects in section 6.6.
- Contents of section `10:12` (MOODBOARD) and section `562:14322` (Sprint 2). `get_metadata` returns them with no children.
- Not walked node by node (structure, names and variant values are complete from metadata, but there are no fills, spacing or text values): the 71 remaining icon sets on ICONS, all icon sets in DRAFT - DANIEL and DRAFT - IRENE (copies of the ICONS page), the duplicate Button and Badge sets in DRAFT - SANDRA (`255:1944`, `353:2732`, `342:1701`, `353:3439`, `353:3578`), `305:69979`, `295:14015`, `295:14037`, `301:54877` (the script could not locate this layer), and the screen mock-ups on 404 PAGES, AUTHENTICATIONS and the DRAFT pages.
- **Dark mode.** No dark-mode values were visible anywhere. Every value in this audit is the one mode the nodes resolve to.

**The file changed while I was reading it.** Nodes that were not in the morning `get_metadata` dump appeared in the layers panel later: `Title Header/Design System` on MODALS ✅, `Plugin Generated: Annotation` and `Dimensions v1.3.2` on INPUT ✅, plus extra top-level notes on DRAFT - DANIEL. Another collaborator's avatar ("I") was in the file. The newest components (`2146:*`, `2147:*`, `2148:*`, `2149:*`, `2155:*`, `2220:*`, `2249:*`) look recent. Treat counts as a snapshot.

## Totals (for checking)

| Category | Total found | Notes |
|---|---|---|
| Pages | 71 | 13 separator pages `---`, 5 section-header pages (💎), 33 content pages with no layers |
| Variables (distinct names seen bound in the file) | 82 | 65 colour + 10 `Spacing/*` + 5 `Radius/*` + 1 `Radius System/*` + 1 `height/*`. Collections and modes could not be read |
| Local colour (paint) styles | 0 | Properties panel lists none |
| Local text styles | 30 | Headings 6, Body 11, Mobile/Headings 4, Mobile/Body 9 |
| Local effect styles | 2 | `Shadows/Shadow - Float`, `Shadows/Shadow - Subtle` |
| Local grid styles | 0 | Properties panel lists none |
| Remote (library) styles seen in use | 4 effect | `Shadow/xs`, `Shadow/xl`, `Drop Shadow/xs`, `Background blur/sm` |
| Component sets | 257 | 880 variants |
| Standalone components | 15 | |
| Component nodes in total | 895 | 880 variants + 15 standalone |
| ...on canonical (non-draft) pages | 82 sets / 269 variants + 6 standalone | ICONS 74 sets, BUTTONS 1+1, BADGES 1, INPUT 1, DROPDOWNS 2, AVATARS 2, MODALS 1, CARDS 3, EMPTY STATE 1 |
| ...on DRAFT pages | 175 sets / 611 variants + 9 standalone | DANIEL 82+1, SANDRA 15+5, ERIC 4+3, IRENE 75 |
| Instances (all pages, metadata) | 974 | |
| Text layers (all pages, metadata) | 2,146 | 368 text layers inside components were read in detail, and 24 of them use a text style |
| Icons | 74 sets / 151 variants on ICONS | vuesax icon set (linear + bulk), SVG vectors; copied in two drafts |
| Inconsistencies logged | 40 | section 8 |

## 1. File map

Every page in file order, with its top-level nodes. Counts come from `get_metadata`, which does not list the inside of component masters, so component pages show 0 frames for their insides.

| # | Page | Page id | Top-level nodes (type, name, id, w x h) | Frames / components / instances / text |
|---|---|---|---|---|
| 1 | THUMBNAIL | `0:1` | (empty) | 0 / 0 / 0 / 0 |
| 2 | GETTING STARTED | `1:2` | (empty) | 0 / 0 / 0 / 0 |
| 3 | MOODBOARD  | `10:11` | section **MOODBOARD** `10:12` 5110x3583 | 0 / 0 / 0 / 0 |
| 4 | DRAFT - DANIEL | `68:324` | frame **Containers** `263:6944` 1963x2252<br>frame **Avatars** `423:14472` 1166x952<br>frame **Icons** `423:16689` 1600x1941.88<br>frame **Shadows** `423:18000` 1195x880<br>frame **Loading Indicators** `424:466` 1487x1125<br>frame **Grids/Spacing** `424:487` 3192x1735<br>frame **Containers** `424:15248` 3192x3422<br>frame **Cards** `429:14557` 2156x2118<br>frame **Nav Bar** `562:14330` 593x1218<br>frame **Typography** `424:514` 3687x10649<br>frame **Frame 7246** `472:14136` 1226x1024<br>frame **Frame 7247** `539:62188` 1512x982<br>section **Sprint 2** `562:14322` 336x512<br>frame **Autentication 01** `564:1625` 1440x800<br>frame **Progress Indicator** `567:16716` 1440x956<br>frame **Autentication 02** `564:13951` 1440x800<br>frame **Autentication 3** `564:14116` 1440x800<br>frame **Icons** `699:1577` 771x469<br>symbol **RSSB Logo** `562:16043` 41x37<br>frame **Group 1261152955** `2022:1023` 655x80 | 436 / 202 / 37 / 259 |
| 5 | DRAFT - SANDRA | `19:16` | frame **Colors** `188:1365` 1724x2952<br>frame **Buttons** `188:1649` 1308x2808<br>frame **Buttons** `255:461` 796x1600<br>frame **Input Fields** `295:13834` 1312x1807<br>instance **Component 4** `1165:13704` 442x56<br>frame **CheckBoxes/Radio/Toggles** `305:73891` 1042x1160<br>frame **Badges** `196:197` 1308x624<br>symbol **Nav Item** `297:20169` 320x70<br>symbol **Title Header/Design System** `353:2121` 1436x134<br>frame **Buttons** `353:2125` 1600x1725<br>frame **Badges** `353:3090` 1600x709<br>frame **Badges** `353:3574` 1600x709<br>symbol **Table Cell Item/Action** `410:2133` 89x25<br>frame **Table Cell** `410:2186` 390x418<br>frame **Tables** `411:8113` 3873x2020<br>frame **OTP** `443:22671` 1440x900<br>frame **Clarity Popup** `443:23048` 1440x900<br>frame **Modals Overlay** `448:16419` 1440x900<br>frame **Modals Overlay** `448:17144` 1440x900<br>frame **Modals Overlay** `448:15777` 1440x900<br>frame **Clarity Popup** `454:14050` 1440x900<br>frame **Clarity Popup** `455:14156` 1440x900<br>frame **Clarity Popup** `457:14243` 1440x900<br>frame **Clarity Popup** `457:17626` 1440x900<br>frame **Clarity Popup** `468:14863` 1440x1271<br>frame **Clarity Popup** `457:17401` 1440x900<br>frame **Modals Overlay** `455:14191` 1440x900<br>symbol **@VariableHTypeTemplate** `527:46029` 38x19<br>frame **Authentication Screen** `608:14886` 1440x1024<br>frame **Authentication Screen** `627:17484` 1440x1024<br>frame **Authentication Screen** `609:15996` 1440x1024<br>frame **Authentication Screen** `609:16054` 1440x1024<br>frame **Authentication Screen** `613:14243` 1440x1024<br>frame **Authentication Screen** `613:14096` 1440x1024<br>frame **Authentication Screen** `613:14375` 1440x1024<br>frame **Authentication Screen** `620:14381` 1440x1024<br>frame **Authentication Screen** `621:14515` 1440x1024<br>frame **Authentication Screen** `622:15198` 1440x1024 | 825 / 252 / 300 / 425 |
| 6 | DRAFT - ERIC | `1343:16048` | frame **Design/System/Pagination** `1366:15964` 1595x2046<br>frame **Design/System/Empty states** `1366:17831` 1595x1708<br>text **Breadcrumbs drafts** `1393:323` 178x22<br>frame **Frame 7299** `1401:2067` 1515x1360<br>frame **Design/System/Checbox** `1428:14178` 1595x2697<br>frame **Design/System/Typography** `1455:466` 4141x8381<br>frame **Design/System/Radio buttons** `1454:26904` 1595x2697<br>frame **Design/System/Toggle** `1454:27272` 1595x2890<br>frame **Frame 7349** `1455:1508` 12616x360<br>frame **Accordion** `2220:625` 832x277<br>symbol **solar:layers-minimalistic-broken** `2220:796` 20x20<br>frame **Space** `2220:821` 293x143<br>frame **Screen** `2220:1044` 1400x868<br>frame **Screen** `2228:1513` 1400x868<br>frame **Frame 7373** `2228:1671` 216x64<br>symbol **solar:close-circle-bold-duotone** `2220:940` 20x20<br>frame **Input** `2220:945` 423x394<br>frame **Search** `2230:697` 296x132 | 596 / 13 / 107 / 393 |
| 7 | DRAFT - IRENE | `1375:13826` | frame **icons** `1404:15884` 1595x1910<br>frame **Frame 7243** `1404:16609` 1595x2933<br>frame **Frame 7244** `1404:16877` 2331x6515<br>frame **Frame 7245** `1430:26361` 1893x5436<br>frame **Frame 7349** `1487:28497` 8542x360<br>frame **design system** `2155:8820` 1917x9137 | 835 / 153 / 330 / 365 |
| 8 | --- | `1341:13600` | (empty) | 0 / 0 / 0 / 0 |
| 9 | --- | `20:60` | (empty) | 0 / 0 / 0 / 0 |
| 10 | --- | `19:61` | (empty) | 0 / 0 / 0 / 0 |
| 11 | TASK DIVISION  | `19:17` | frame **Desktop - 1** `19:18` 595x1537<br>frame **Desktop - 2** `19:51` 595x158 | 19 / 0 / 0 / 22 |
| 12 | GUIDELINES | `15:126` | (empty) | 0 / 0 / 0 / 0 |
| 13 | --- | `15:45` | (empty) | 0 / 0 / 0 / 0 |
| 14 | --- | `19:60` | (empty) | 0 / 0 / 0 / 0 |
| 15 | 💎 FOUNDATION 💎 | `19:62` | (empty) | 0 / 0 / 0 / 0 |
| 16 | --- | `20:14` | (empty) | 0 / 0 / 0 / 0 |
| 17 | ~ COLORS | `19:63` | frame **Colors** `354:1230` 1600x2549 | 80 / 0 / 1 / 126 |
| 18 | ~ TYPOGRAHY | `20:5` | frame **Typography** `946:3128` 3687x10649 | 220 / 0 / 1 / 185 |
| 19 | ~ ICONS | `20:6` | frame **Icons** `946:3641` 1600x1867<br>frame **Frame 7244** `991:723` 1595x1798 | 123 / 151 / 23 / 26 |
| 20 | ~ LOADING INDICATORS | `20:7` | (empty) | 0 / 0 / 0 / 0 |
| 21 | ~ LOGOS | `20:8` | (empty) | 0 / 0 / 0 / 0 |
| 22 | ~ SHADOWS | `20:9` | frame **Shadows** `946:4862` 1195x880 | 3 / 0 / 1 / 0 |
| 23 | ~ GRIDS & SPACING | `20:10` | (empty) | 0 / 0 / 0 / 0 |
| 24 | ~ DESIGN ANNOTATIONS/HEADINGS | `20:11` | (empty) | 0 / 0 / 0 / 0 |
| 25 | --- | `20:12` | (empty) | 0 / 0 / 0 / 0 |
| 26 | 💎 SHARED COMPONENTS 💎 | `20:13` | (empty) | 0 / 0 / 0 / 0 |
| 27 | --- | `20:15` | (empty) | 0 / 0 / 0 / 0 |
| 28 | ~ BUTTONS ✅ | `20:16` | frame **Buttons** `354:1497` 1245x1831<br>frame **Frame 7242** `814:1639` 1208x637<br>frame **Frame 7243** `814:14045` 2128x3919<br>frame **Frame 7244** `945:4081` 1595x2729 | 89 / 52 / 37 / 98 |
| 29 | ~ BADGES | `20:17` | frame **Badges** `354:1846` 1600x709<br>frame **Frame 7246** `945:2102` 1673x2277 | 58 / 24 / 21 / 31 |
| 30 | ~ INPUT ✅ | `20:18` | frame **Input fields** `374:5076` 1081x1256<br>frame **Frame 7243** `815:17250` 1595x3040<br>instance **Component 4** `831:96629` 320x44 | 75 / 10 / 26 / 46 |
| 31 | ~ DROPDOWNS | `20:19` | frame **Dropdowns** `375:1566` 1600x903<br>frame **Frame 7243** `945:3081` 1595x3442 | 73 / 9 / 20 / 44 |
| 32 | ~ NAVIGATION | `20:20` | (empty) | 0 / 0 / 0 / 0 |
| 33 | ~ AVATARS | `20:21` | frame **Avatars** `946:3539` 1166x952<br>frame **Frame 7243** `1402:2355` 1595x2576 | 40 / 24 / 24 / 35 |
| 34 | ~ CHECK BOX & TOGGLES | `20:22` | (empty) | 0 / 0 / 0 / 0 |
| 35 | ~TOOLTIPS | `20:23` | (empty) | 0 / 0 / 0 / 0 |
| 36 | ~ PROGRESS INDICATORS | `20:24` | (empty) | 0 / 0 / 0 / 0 |
| 37 | --- | `20:26` | (empty) | 0 / 0 / 0 / 0 |
| 38 | 💎 SHARED ASSETS 💎 | `20:25` | (empty) | 0 / 0 / 0 / 0 |
| 39 | --- | `20:27` | (empty) | 0 / 0 / 0 / 0 |
| 40 | ~ 404 PAGES | `20:28` | frame **EjoHeza/404/ENG** `1641:13600` 1728x1117<br>frame **Ishema/404/ENG** `1641:13728` 1728x1117<br>frame **Frame 1000002721** `1641:13735` 1256x1002<br>frame **Kwivuza/404/ENG** `1648:13950` 1728x1117<br>frame **Imisanzu/404/ENG** `1648:14222` 1728x1117<br>frame **Frame 1000002721** `1648:14229` 1256x1002<br>frame **Staff/404/ENG** `1649:14499` 1728x1117<br>frame **404/ENG** `1655:851` 360x640<br>frame **404/ENG** `1655:1042` 360x640<br>frame **404/ENG** `1655:1113` 360x640<br>frame **404/ENG** `1655:1184` 360x640 | 112 / 0 / 19 / 29 |
| 41 | ~ AUTHENTICATIONS  | `20:29` | frame **Screen · Login** `2149:238` 1440x900<br>frame **Screen · Sign Up** `2149:11926` 1440x900 | 8 / 0 / 7 / 10 |
| 42 | ~ EMAIL TEMPLATES | `20:30` | (empty) | 0 / 0 / 0 / 0 |
| 43 | ~ CTA SECTIONS | `20:31` | (empty) | 0 / 0 / 0 / 0 |
| 44 | --- | `20:32` | (empty) | 0 / 0 / 0 / 0 |
| 45 | 💎 PRODUCT COMPONENTS 💎 | `20:33` | (empty) | 0 / 0 / 0 / 0 |
| 46 | --- | `20:34` | (empty) | 0 / 0 / 0 / 0 |
| 47 | ~ DASHBOARDS | `20:35` | (empty) | 0 / 0 / 0 / 0 |
| 48 | ~ SETTINGS | `20:36` | (empty) | 0 / 0 / 0 / 0 |
| 49 | ~ USER PROFILE | `20:37` | (empty) | 0 / 0 / 0 / 0 |
| 50 | ~ MODALS ✅ | `20:38` | frame **Scrim** `2147:19` 960x228 | 1 / 1 / 0 / 0 |
| 51 | ~ PAGINATION ✅ | `20:39` | (empty) | 0 / 0 / 0 / 0 |
| 52 | ~ TABLES ✅ | `20:40` | (empty) | 0 / 0 / 0 / 0 |
| 53 | ~ CHARTS  | `20:41` | (empty) | 0 / 0 / 0 / 0 |
| 54 | ~ NOTIFICATIONS & ALERT | `20:42` | (empty) | 0 / 0 / 0 / 0 |
| 55 | ~ CARDS ✅ | `20:43` | symbol **Card** `2146:314` 360x144<br>symbol **Card / With Action** `2146:10891` 360x172<br>symbol **Card / Selected** `2146:10898` 360x144 | 0 / 3 / 0 / 0 |
| 56 | ~ FORMS ✅ | `20:44` | (empty) | 0 / 0 / 0 / 0 |
| 57 | ~ SIDE NAVIGATION BAR ✅ | `20:45` | (empty) | 0 / 0 / 0 / 0 |
| 58 | ~ FILTERS | `20:46` | (empty) | 0 / 0 / 0 / 0 |
| 59 | ~ METRICS | `20:47` | (empty) | 0 / 0 / 0 / 0 |
| 60 | ~ BREADCRUMBS | `20:48` | (empty) | 0 / 0 / 0 / 0 |
| 61 | ~ EMPTY STATE | `20:49` | symbol **Empty State** `2148:31` 400x340 | 0 / 1 / 0 / 0 |
| 62 | ~ FILE UPLOAD | `20:50` | (empty) | 0 / 0 / 0 / 0 |
| 63 | ~ DATE PICKER | `20:51` | (empty) | 0 / 0 / 0 / 0 |
| 64 | ~ SECTION HEADERS | `20:52` | (empty) | 0 / 0 / 0 / 0 |
| 65 | ~ FOOTER ✅ | `20:53` | (empty) | 0 / 0 / 0 / 0 |
| 66 | ~ INLINE CTAs | `20:54` | (empty) | 0 / 0 / 0 / 0 |
| 67 | ~ PROGRESS INDICATORS ✅ | `20:55` | (empty) | 0 / 0 / 0 / 0 |
| 68 | ~ ACTIVITY COMPONENTS | `20:56` | (empty) | 0 / 0 / 0 / 0 |
| 69 | ~ TABS | `20:57` | (empty) | 0 / 0 / 0 / 0 |
| 70 | --- | `20:58` | (empty) | 0 / 0 / 0 / 0 |
| 71 | 💎 ARCHIVED 💎 | `20:59` | frame **Frame 7244** `989:16764` 2128x3919 | 13 / 0 / 20 / 52 |


Pages that hold components or foundations: COLORS, TYPOGRAHY, ICONS, SHADOWS, BUTTONS ✅, BADGES, INPUT ✅, DROPDOWNS, AVATARS, MODALS ✅, CARDS ✅, EMPTY STATE, and the four DRAFT pages. **Pages marked ✅ that are empty:** PAGINATION ✅ `20:39`, TABLES ✅ `20:40`, FORMS ✅ `20:44`, SIDE NAVIGATION BAR ✅ `20:45`, FOOTER ✅ `20:53`, PROGRESS INDICATORS ✅ `20:55`.

Design notes written as top-level text on the draft pages (team decisions, quoted as data):
- DRAFT - SANDRA `19:16`: "Use Multiples of 2 for corner radius"; "For all strokes we use 200 shades"; "Loading will go to state instead of Type"; a naming-convention note (use "/" for grouping, write names in full and avoid abbreviations, use "_" instead of spaces, "Start sizes from medium -> default"); colour proposals for product gradients (green and RSSB blue for Kwivuza, navy, pink) marked "Add these Colors to the design system".
- DRAFT - DANIEL `68:324`: "GRIDS; Since we are sticking with 4px -> The margins, gutters etc are multiples of 4"; "SHADOWS -> Lets have them in multiples of our base grid system"; "ICONS -> Can wer have the icons in uniform mode"; "Containers -> ... lets update the name of this component not card".

## 2. Variables

**Collections and modes: not readable** (see section 0). The names below are the ones bound somewhere in the file, with the value each resolved to where it was read. "Read on" gives one or more node ids. No aliases were visible: the panel shows only the final value.

### 2.1 Colour (65 names)

| # | Name | Value read | Read on | Uses seen (fill + stroke, all read nodes incl. doc frames) | Note |
|---|---|---|---|---|---|
| 1 | `Base/Base White` | `#FFFFFF` | `374:4433`, `374:4362` | 307 |  |
| 2 | `Base/Base Black` | `#10161D` (get_variable_defs: `#0a0a0b`) | `374:4378(child)`, `946:3598` | 97 | Same name, two values: `#10161D` in the panel (62 nodes, e.g. swatch `354:1412`) and `#0A0A0B` on Title Header text (`946:3129`, `424:488`) and in `get_variable_defs` 19:63. Equals `Neutrals/Neutrals700`. |
| 3 | `Primary/Primary00` | `#FCFBFE` | `560:14179`, `560:14185` | 10 | DRAFT - DANIEL only |
| 4 | `Primary/Primary10` | `#F9F8FD` | `417:5113`, `427:15297` | 14 | DRAFT - DANIEL only |
| 5 | `Primary/Primary50` | `#EBE9F9` | `814:16406(child)`, `375:2970` | 84 |  |
| 6 | `Primary/Primary100` | `#D7D3F4` | `814:16406(child)`, `354:1244` | 40 |  |
| 7 | `Primary/Primary200` | `#C3BEEE` | `946:3649`, `2249:8081` | 40 |  |
| 8 | `Primary/Primary300` | `#AFA8E9` | `354:1252`, `436:14869(child)` | 13 |  |
| 9 | `Primary/Primary400` | `#877CDD` | `354:1256`, `946:3146` | 233 |  |
| 10 | `Primary/Primary500` | `#4C3BCD` | `375:2977`, `375:2985` | 14 |  |
| 11 | `Primary/Primary` | `#3725C7` | `814:16406(child)`, `374:4430` | 213 | Is the 600 step (swatch "600") |
| 12 | `Primary/Primary700` | `#2C1E9F` | `354:1268` | 1 |  |
| 13 | `Secondary/Secondary50` | `#F6F5FF` | `354:1462` | 1 |  |
| 14 | `Secondary/Secondary100` | `#DCD7FE` | `354:1466` | 1 |  |
| 15 | `Secondary/Secondary200` | `#AC94FA` | `354:1470` | 1 |  |
| 16 | `Secondary/Secondary300` | `#9061F9` | `354:1474` | 1 |  |
| 17 | `Secondary/Secondary400` | `#7E3AF2` | `354:1478` | 1 |  |
| 18 | `Secondary/Secondary500` | `#6C2BD9` | `354:1482` | 1 |  |
| 19 | `Secondary/Secondary` | `#5521B5` | `354:1486` | 1 | 600 step |
| 20 | `Secondary/Secondary700` | `#4A1D96` | `354:1490` | 1 |  |
| 21 | `Error/Error50` | `#FCF1F1` | `375:3003`, `354:1277` | 2 |  |
| 22 | `Error/Error100` | `#FCCFCF` | `354:1281`, `563:15104` | 20 |  |
| 23 | `Error/Error200` | `#FA9E9E` | `374:4441`, `354:1285` | 2 |  |
| 24 | `Error/Error300` | `#F98686` | `354:1289` | 1 |  |
| 25 | `Error/Error400` | `#F76E6E` | `354:1293` | 1 |  |
| 26 | `Error/Error500` | `#F64C4C` | `354:1297` | 1 |  |
| 27 | `Error/Error` | `#F20D0D` | `374:4440`, `374:4429` | 24 | 600 step |
| 28 | `Error/Error700` | `#C20A0A` | `354:1305`, `563:15105` | 2 |  |
| 29 | `Warning/Warning50` | `#FFF6E6` | `354:1314` | 1 |  |
| 30 | `Warning/Warning100` | `#FFECCD` | `354:1318`, `354:1859` | 3 |  |
| 31 | `Warning/Warning200` | `#FFE3B4` | `354:1322` | 1 | Exact duplicate of `Warning/Warning300` |
| 32 | `Warning/Warning300` | `#FFE3B4` | `354:1326` | 1 | Exact duplicate of `Warning/Warning200` |
| 33 | `Warning/Warning400` | `#FFC768` | `354:1330` | 1 |  |
| 34 | `Warning/Warning500` | `#FFB536` | `354:1334`, `436:14103(child)` | 7 |  |
| 35 | `Warning/Warning` | `#FFA204` | `354:1338` | 1 | 600 step |
| 36 | `Warning/Warning700` | `#CC8203` | `354:1342` | 1 |  |
| 37 | `Success/Success50` | `#E8FCF2` | `354:1351` | 1 |  |
| 38 | `Success/Success100` | `#D1F9E5` | `354:1355` | 1 |  |
| 39 | `Success/Success200` | `#BAF5D8` | `354:1359`, `354:1863` | 3 |  |
| 40 | `Success/Success300` | `#A3F2CB` | `354:1363` | 1 |  |
| 41 | `Success/Success400` | `#76ECB1` | `354:1367` | 1 |  |
| 42 | `Success/Success500` | `#48E597` | `374:4363(child)`, `354:1371` | 2 |  |
| 43 | `Success/Success` | `#1ADF7D` | `354:1375` | 1 | 600 step |
| 44 | `Success/Success700` | `#15A65E` | `374:4377(child)`, `354:1379` | 7 |  |
| 45 | `Neutrals/Neutrals50` | `#F9F9FB` | `374:4408`, `946:3128` | 3 |  |
| 46 | `Neutrals/Neutrals100` | `#F2F4F7` | `946:3595`, `946:3589` | 35 |  |
| 47 | `Neutrals/Neutrals200` | `#E4E7EC` | `374:4362`, `375:2994` | 77 |  |
| 48 | `Neutrals/Neutrals300` | `#CED2DA` | `375:2992`, `354:1400` | 34 |  |
| 49 | `Neutrals/Neutrals400` | `#97A1AF` | `946:3557(child)`, `946:3555(child)` | 93 |  |
| 50 | `Neutrals/Neutrals500` | `#637083` | `374:4437`, `374:4439` | 91 |  |
| 51 | `Neutrals/Base Black` | `#141C24` | `436:14133`, `436:14106` | 3 | `#141C24`: a third "black" next to `Base/Base Black` and `Neutral Gray/900` |
| 52 | `Neutrals/Neutrals700` | `#10161D` | `354:1416`, `421:27274` | 2 | Exact duplicate of `Base/Base Black` `#10161D` |
| 53 | `Neutral Gray/600` | `#414E62` | `354:1237`, `354:1274` | 7 | Variable or library paint style (not distinguishable) |
| 54 | `Neutral Gray/900` | `#141C24` | `354:1236`, `354:1273` | 7 | Variable or library paint style (not distinguishable); same value as `Neutrals/Base Black` |
| 55 | `Gray/100` | `#F2F4F7` | `374:4365`, `374:4370` | 2 | Same value as `Neutrals/Neutrals100`; probably external library (shown with "?" on `374:4365`) |
| 56 | `Gray/200` | `#EAECF0` | `421:27272` | 1 | Probably external library |
| 57 | `Gray/300` | `#D0D5DD` | `374:4408`, `374:4397` | 2 | Probably external library (shown with "?" on `374:4408`) |
| 58 | `Gray/500` | `#667085` | `374:4431`, `374:4420` | 4 | Probably external library |
| 59 | `Gray/600` | `#475467` | `374:4443`, `374:4432` | 5 | Probably external library |
| 60 | `Gray/700` | `#344054` | `375:2967`, `375:3000` | 3 | Probably external library |
| 61 | `Gray/900` | `#101828` | `374:4367`, `374:4373` | 4 | Probably external library |
| 62 | `White` | `#FFFFFF` | `814:16406(child)`, `374:4441` | 25 | Duplicate of `Base/Base White` |
| 63 | `white` | `#FFFFFF` | `814:16406(child)`, `436:14137(child)` | 18 | Duplicate of `Base/Base White` (lower-case name) |
| 64 | `Indigo` | `#0E0E2C` | `560:14182`, `560:14188` | 8 | DRAFT - DANIEL only, no family prefix |
| 65 | `Text/Body` | `#4A4A68` | `560:14183`, `560:14189` | 6 | DRAFT - DANIEL only |

Notes:
- `get_variable_defs` on page `19:63` (the Colors page) returned 54 entries: 51 colours plus `Spacing/xxs`, `Spacing/l` and `Spacing/xxl`. Every value there matches the Properties panel except `Base/Base Black`, which comes back as `#0a0a0b` there and as `#10161D` on 62 nodes in the panel.
- `Gray/100`, `Gray/200`, `Gray/300`, `Gray/500`, `Gray/600`, `Gray/700` and `Gray/900` have the same names and values as the Untitled UI gray scale. They look like they come from an external library. On `374:4408` and `374:4365` the panel shows them with a "?" marker (shown as `? Gray/300`, `? Gray/100`), which Figma uses for a missing library reference.
- `White` and `white` (both `#FFFFFF`) exist next to `Base/Base White`.
- `Primary/Primary00` and `Primary/Primary10` appear only in DRAFT - DANIEL components.
- `Neutral Gray/600` and `Neutral Gray/900` appear only on the description text of the Colors page. They might be paint styles from a library rather than variables; the panel does not say which.

### 2.2 Number (17 names)

| Name | Value (hover read) | Used as | Read on | Uses seen |
|---|---|---|---|---|
| `Spacing/xxs` | 2px | padding, gap | `375:2965` (also `get_variable_defs` 19:63: `2`) | 122 padding, 8 gap |
| `Spacing/xs` | 4px | padding, gap, **radius** | `2146:315`, `354:1851` | 38 padding, 3 gap, **82 radius** |
| `Spacing/s` | 8px | padding, gap, **radius** | `2146:314` | 239 padding, 12 gap, **5 radius** |
| `Spacing/sm` | 16px | padding, gap, **radius** | `354:1503` | 147 padding, 9 gap, **22 radius** |
| `Spacing/base` | 16px | padding | `422:13691` | 2 |
| `Spacing/m` | 24px | padding, gap | `2146:314` | 3 padding, 7 gap |
| `Spacing/ml` | 32px | padding, gap | `2147:20`, `422:13691` | 1 padding, 3 gap |
| `Spacing/l` | 40 (`get_variable_defs`) | padding | `411:2800`, `417:5113` | 4 |
| `Spacing/xl` | 48px | gap | `422:13690` | 1 |
| `Spacing/xxl` | 64 (`get_variable_defs`) | padding | `2148:31`, `354:1233` | 2 |
| `Radius/s` | 4px | radius | `354:1859` | 2 |
| `Radius/sm` | 6px | radius | `374:4362` | 2 |
| `Radius/m` | 10px | radius | `2146:314` | 7 |
| `Radius/ml` | 16px | radius | `2147:20` | 1 |
| `Radius/Round` | 999px | radius | `2148:32` | 3 |
| `Radius System/rounded-full` | 9999px | radius | `946:3544` | 16 |
| `height/h-8` | 32px | max height | `354:1851` | 36 (all badges) |

Scope: not readable. In use, the `Spacing/*` variables are bound to corner radius 109 times (`Spacing/xs`, `Spacing/s`, `Spacing/sm`), so their scope is at least "all" or includes corner radius.

## 3. Styles

### 3.1 Local styles (from the Properties panel with nothing selected)

**Colour styles: 0. Grid styles: 0.**

**Text styles: 30.** Values were read from the specimen layer that uses each style on the Typography page (`946:3128`). All are DM Sans.

| Style | Size / line height (style list) | Weight | Style | Letter spacing | Specimen node |
|---|---|---|---|---|---|
| Headings/Display 1 | 144/160 | 700 | Bold | 0% | `946:3154` |
| Headings/Display 2 | 96/100 | 700 | Bold | 0% | `946:3167` |
| Headings/Heading 1 | 60/70 | 700 | Bold | 0% | `946:3180` |
| Headings/Heading 2 | 48/60 | 700 | Bold | 0% | `946:3193` |
| Headings/Heading 3 | 40/48 | 700 | Bold | 0% | `946:3206` |
| Headings/Heading 4 | 32/38 | 700 | Bold | 0% | `946:3219` |
| Body/Hero Bold | 28/36 | 700 | Bold | 0% | `946:3237` |
| Body/Hero Standard | 28/36 | 400 | Regular | 0% | `946:3250` |
| Body/Feature Bold | 24/32 | 700 | Bold | 0% | `946:3263` |
| Body/Feature Standard | 24/32 | 400 | Regular | 0% | `946:3276` |
| Body/Highlight Medium | 18/120 | not readable | not readable | not readable | none (no specimen) |
| Body/Content Bold | 16/24 | 700 | Bold | 0% | `946:3289` |
| Body/Content Accent | 16/24 | 500 | Medium | 0% | `946:3302` |
| Body/Content Regular | 16/24 | 400 | Regular | 0% | `946:3315` |
| Body/Caption Bold | 14/20 | 700 | Bold | 0% | `946:3328` |
| Body/Caption Medium | 14/20 | 500 | Medium | 0% | `946:3341` |
| Body/Caption Regular | 14/20 | 400 | Regular | 0% | `946:3354` |
| Mobile/Headings/Display 1 | 44/50 | 700 | Bold | 0% | `946:3372` |
| Mobile/Headings/Heading 2_Hero | 40/45 | 700 | Bold | 0% | `946:3385` |
| Mobile/Headings/Heading 3 | 28/32 | 700 | Bold | 0% | `946:3398` |
| Mobile/Headings/Heading 4 | 20/24 | 700 | Bold | 0% | `946:3411` |
| Mobile/Body/Feature Bold | 18/20.5 (node: 20.52px) | 700 | Bold | 0% | `946:3429` |
| Mobile/Body/Feature Medium | 18/20.5 | 500 | Medium | 0% | `946:3442` |
| Mobile/Body/Feature Standard | 18/20.5 | 400 | Regular | 0% | `946:3455` |
| Mobile/Body/Highlight Bold | 16/18 | 700 | Bold | 0% | `946:3468` |
| Mobile/Body/Highlight Standard | 16/18 | 400 | Regular | 0% | `946:3481` |
| Mobile/Body/Content Bold | 14/16 | 700 | Bold | 0% | `946:3494` |
| Mobile/Body/Content Regular | 14/16 (node: 15.96px) | 400 | Regular | 0% | `946:3507` |
| Mobile/Body/Caption Regular | 12/14 | 400 | Regular | 0% | `946:3520` |
| Mobile/Body/Footnote Regular | 10/12 | 400 | Regular | 0% | `946:3533` |

**Effect styles: 2.**

| Style | Value | Read on |
|---|---|---|
| `Shadows/Shadow - Float` | Drop shadow X 2, Y 2, Blur 26, Spread 0, `#3725C7` 10% | `946:4866`, `2147:20` |
| `Shadows/Shadow - Subtle` | Drop shadow X 5, Y 5, Blur 30, Spread -10, `#10161D` 5% | `946:4867`, `2146:314` |

### 3.2 Remote styles seen in use (not local)

| Style | Value | Uses | Example nodes |
|---|---|---|---|
| `Shadow/xs` | Drop shadow X 0, Y 1, Blur 2, Spread 0, `#101828` 5% | 43 | `354:1503`, `374:4441` |
| `Drop Shadow/xs` | X 0, Y 1, Blur 2, Spread 0, `#101828` 5% | 2 | `374:4363`, `297:17360` |
| `Shadow/xl` | X 0, Y 8, Blur 8, Spread -4, `#101828` 3% + X 0, Y 20, Blur 24, Spread -4, `#101828` 8% | 7 | `436:14817` |
| `Background blur/sm` | Background blur 8 | 3 | `436:14826` |

### 3.3 Styles that duplicate variables, or each other

- No local colour styles exist, so there is no direct colour style/variable duplication. `Neutral Gray/900` `#141C24` (Colors page text, `354:1236`) has the same value as `Neutrals/Base Black` `#141C24` (`436:14133`), and `Neutral Gray/*` may be a library paint style (section 2.1).
- `Shadow/xs` and `Drop Shadow/xs` are two remote styles with the same value.
- Unstyled shadows repeat the same recipe: `X 0, Y 1, Blur 2, #101828 5%` combined with a 3px focus spread (`#D7D3F4`, `#EBEEF5`, `#FEE7E7`) is hand-built on 20 button and checkbox nodes (e.g. `354:1522`, `354:1630`, `354:1714`) instead of a focus-ring effect style.

## 4. Type

**Families and files.**
- **DM Sans**: every component and text style. Weights seen: 400 Regular, 500 Medium, 600 SemiBold, 700 Bold.
- **Inter** 400 Regular: 145 documentation labels on the Typography page (e.g. `946:3145`, `946:3147`).
- **Roboto** 700 Bold: the "Primary" label on the Typography page `946:3134`, and the MOBILE/TAB/DESKTOP labels in DRAFT - DANIEL `424:506`, `424:509`, `424:512`.
- Font files: not readable in view-only mode. No local font files were found or checked.

**Text styles:** see 3.1 (30 styles).

**Typography page documentation that disagrees with the styles:**

| Style | Label on the page | Actual style value | Label node area |
|---|---|---|---|
| Headings/Display 1 | "Line Height: 150" | 160px | `946:3154` |
| Headings/Heading 2 | "Line Height: 55" | 60px | `946:3193` |
| Mobile/Body/Content Regular | "Line Height: 16" | 15.96px | `946:3507` |
| Mobile/Body/Feature Bold | "Line Height: 20.5" | 20.52px | `946:3429` |
| all 29 documented styles | "Letter Spacing: Auto" | 0% | |
| Body/Highlight Medium | not documented | 18/120 | |

**Text in components that does NOT use a style.** Of 368 text layers read inside components, **344 have no text style** and 24 do. Every one of the 24 is in DRAFT - DANIEL: `Body/Feature Bold` and `Body/Content Regular` in Card `560:14178`, `Mobile/Body/Caption Regular` and `Mobile/Body/Content Bold` in NavBar `563:7960`. None of the canonical components (Button, Badge, Input, Dropdown, Avatar, Modal, Card, Empty State) uses a text style.

| Family | Weight | Size | Line height | Letter spacing | Layers | Matching style (not applied) | Example nodes |
|---|---|---|---|---|---|---|---|
| DM Sans | 700 | 14px | 20px | 0% | 64 | Body/Caption Bold | `814:16406(child)`, `2146:10897`, `421:31036(child)`, `421:31051(child)`, `421:31006(child)` |
| DM Sans | 700 | 10px | 16px | 0% | 59 | none | `814:16406(child)`, `421:31006(child)`, `421:31021(child)`, `436:14136(child)`, `436:14137(child)` |
| DM Sans | 500 | 14px | 20px | 0% | 50 | Body/Caption Medium | `374:4437`, `374:4439`, `374:4440`, `374:4426`, `374:4428` |
| DM Sans | 400 | 14px | 20px | 0% | 34 | Body/Caption Regular | `374:4443`, `374:4432`, `374:4421`, `374:4410`, `374:4399` |
| DM Sans | 500 | 16px | 24px | 0% | 23 | Body/Content Accent | `375:2967`, `375:2975`, `375:2983`, `375:2992`, `375:3000` |
| DM Sans | 400 | 16px | 24px | 0% | 22 | Body/Content Regular | `374:4442`, `374:4431`, `374:4420`, `374:4409`, `374:4398` |
| DM Sans | 600 | 10px | 20px | 0px | 12 | none | `354:1852`, `354:1856`, `354:1860`, `354:1864`, `354:1869` |
| DM Sans | 600 | 14px | 24px | 0px | 12 | none | `354:1906`, `354:1910`, `354:1914`, `354:1918`, `354:1923` |
| DM Sans | 400 | 14px | 100% | 0% | 9 | none | `2220:911`, `2220:927`, `2220:928`, `2220:933`, `2220:934` |
| DM Sans | 500 | 14px | 100% | 0% | 8 | none | `2220:783`, `2220:914`, `2220:930`, `2220:935`, `2220:1012` |
| DM Sans | 500 | 14px | 24px | 0% | 7 | none | `375:2969`, `375:2977`, `375:2985`, `375:2994`, `375:3002` |
| DM Sans | 700 | 16px | 24px | 0% | 5 | Body/Content Bold | `2146:318`, `2146:10895`, `2146:10902`, `436:14133`, `436:14106` |
| DM Sans | 700 | 12px | 16px | 0% | 4 | none | `946:3569`, `2146:317`, `2146:10894`, `2146:10901` |
| DM Sans | 700 | 16px | 20px | 0% | 4 | none | `354:1553`, `354:1567`, `1787:13968`, `354:1572` |
| DM Sans | 700 | 14px | 100% | 0% | 3 | none | `2147:30`, `2147:32`, `2148:37` |
| DM Sans | 400 | 14px | 24px | 0% | 2 | none | `374:4367`, `374:4373` |
| DM Sans | 400 | 12px | 14px | 0% | 2 | Mobile/Body/Caption Regular | `374:4369`, `374:4371` |
| DM Sans | 700 | 18px | 26px | 0% | 2 | none | `2147:25`, `2148:34` |
| DM Sans | 700 | 16px | 100% | 0% | 2 | none | `2147:26`, `562:14472` |
| DM Sans | 500 | 34px | 0px | 0% | 1 | none | `374:4361` |
| DM Sans | 700 | 8px | 18px | 0% | 1 | none | `946:3571` |
| DM Sans | 700 | 14px | 24px | 0% | 1 | none | `946:3567` |
| DM Sans | 700 | 16px | 22px | 0% | 1 | none | `946:3565` |
| DM Sans | 700 | 16px | 26px | 0% | 1 | none | `946:3563` |
| DM Sans | 700 | 20px | 32px | 0% | 1 | none | `946:3561` |
| DM Sans | 700 | 24px | 36px | 0% | 1 | none | `946:3559` |
| DM Sans | 700 | 20px | 120% | 0% | 1 | none | `946:3598` |
| DM Sans | 400 | 12px | 120% | 0% | 1 | none | `946:3599` |
| DM Sans | 700 | 24px | 120% | 0% | 1 | none | `946:3592` |
| DM Sans | 400 | 16px | 120% | 0% | 1 | none | `946:3593` |
| DM Sans | 700 | 24px | 100% | 0% | 1 | none | `2148:33` |
| DM Sans | 700 | 12px | 20px | 0% | 1 | none | `411:2781` |
| DM Sans | 700 | 24px | 20px | 0% | 1 | none | `422:13693` |
| DM Sans | 400 | 16px | 20px | 0% | 1 | none | `422:13694` |
| DM Sans | 500 | 16px | 100% | 0% | 1 | none | `2216:590` |
| DM Sans | 600 | 16px | 100% | 0% | 1 | none | `2218:611` |
| DM Sans | 400 | 16px | 150% | 0% | 1 | none | `2220:697` |
| DM Sans | 600 | 14px | 100% | 0% | 1 | none | `2220:800` |
| DM Sans | 400 | 10px | 14px | 0% | 1 | none | `562:15027` |

## 5. Spacing and radius actually used in components

Counted over the 38 component subtrees read node by node (documentation frames left out). A value "maps to a variable" only if a variable is **bound**. Hard-coded values that happen to equal a variable are marked "equals" but are not bound.

Variable scale for reference: Spacing xxs 2, xs 4, s 8, sm 16, base 16, m 24, ml 32, l 40, xl 48, xxl 64. Radius s 4, sm 6, m 10, ml 16, Round 999, rounded-full 9999.


**Padding (per side)**

| Value | Count | Bound to a variable? | On the 4px grid? | Example nodes |
|---|---|---|---|---|
| Spacing/s | 239 | yes (8px) | yes | `814:16406(child)`, `2147:29`, `2147:31`, `2148:36` |
| Spacing/sm | 147 | yes (16px) | yes | `814:16406(child)`, `374:4372`, `2147:29`, `2147:31` |
| Spacing/xxs | 122 | yes (2px) | no | `814:16406(child)`, `421:31036(child)`, `421:31051(child)`, `421:31006(child)` |
| 14px | 57 | no, no variable has this value | no | `374:4441`, `374:4430`, `374:4419`, `374:4408` |
| 8px | 49 | no (equals `Spacing/s`) | yes | `2218:610`, `2220:685`, `560:14184(child)`, `560:14190(child)` |
| Spacing/xs | 38 | yes (4px) | yes | `374:4372`, `410:2133`, `354:1851`, `354:1855` |
| 10px | 27 | no, no variable has this value | no | `374:4441`, `374:4430`, `374:4419`, `374:4408` |
| 16px | 21 | no (equals `Spacing/sm`, `Spacing/base`) | yes | `2220:625`, `2220:685`, `2220:696`, `2220:820` |
| 12px | 20 | no, no variable has this value | yes | `374:4366`, `421:31199(child)`, `421:31139(child)`, `421:31148(child)` |
| 2.25px | 12 | no, no variable has this value | no | `354:1853`, `354:1857`, `354:1861`, `354:1866` |
| 3px | 12 | no, no variable has this value | no | `354:1907`, `354:1911`, `354:1915`, `354:1920` |
| 20px | 10 | no, no variable has this value | yes | `2220:696`, `560:14179`, `560:14185`, `560:14191` |
| 3.69px | 6 | no, no variable has this value | no | `354:1513`, `354:1537`, `354:1561` |
| 6.75px | 6 | no, no variable has this value | no | `354:1513`, `354:1537`, `354:1561` |
| 24px | 4 | no (equals `Spacing/m`) | yes | `563:7961`, `563:7925` |
| 4px | 3 | no (equals `Spacing/xs`) | yes | `375:3018`, `375:3015`, `375:3012` |
| Spacing/m | 3 | yes (24px) | yes | `2146:314`, `2146:10891`, `2146:10898` |
| 17px | 2 | no, no variable has this value | no | `946:3568` |
| 13px | 2 | no, no variable has this value | no | `946:3589` |
| Spacing/base | 2 | yes (16px) | yes | `422:13691` |
| 6px | 2 | no, no variable has this value | no | `2216:593`, `2218:618` |
| 32px | 2 | no (equals `Spacing/ml`) | yes | `263:6958` |
| Spacing/ml | 1 | yes (32px) | yes | `2147:20` |
| Spacing/xxl | 1 | yes (64px) | yes | `2148:31` |

**Gap**

| Value | Count | Bound to a variable? | On the 4px grid? | Example nodes |
|---|---|---|---|---|
| 8px | 242 | no (equals `Spacing/s`) | yes | `814:16406(child)`, `374:4441`, `374:4430`, `374:4419` |
| 10px | 85 | no, no variable has this value | no | `374:4363`, `375:2964`, `375:2972`, `375:2980` |
| 6px | 47 | no, no variable has this value | no | `374:4434`, `374:4435`, `374:4436`, `374:4438` |
| 20px | 18 | no, no variable has this value | yes | `422:13697`, `560:14179`, `560:14185`, `560:14191` |
| 12px | 17 | no, no variable has this value | yes | `563:7468`, `306:74942`, `306:74948`, `306:74966` |
| 2px | 16 | no (equals `Spacing/xxs`) | no | `306:74945`, `306:74951`, `306:74969`, `306:74975` |
| Spacing/s | 12 | yes (8px) | yes | `374:4356`, `2146:314`, `2146:10891`, `2146:10898` |
| 16px | 11 | no (equals `Spacing/sm`, `Spacing/base`) | yes | `946:3595`, `436:14131`, `436:14104`, `2220:696` |
| 15px | 10 | no, no variable has this value | no | `560:14198`, `560:14204`, `560:14210`, `560:14216` |
| Spacing/xxs | 8 | yes (2px) | no | `375:2965`, `375:2973`, `375:2981`, `375:2990` |
| Spacing/sm | 8 | yes (16px) | yes | `2147:28`, `2148:31`, `411:2780`, `417:5114` |
| Spacing/m | 7 | yes (24px) | yes | `375:2962`, `375:2970`, `375:2978`, `375:2987` |
| 24px | 5 | no (equals `Spacing/m`) | yes | `946:3589`, `436:14895`, `436:14896`, `2220:625` |
| 4px | 4 | no (equals `Spacing/xs`) | yes | `374:4366`, `374:4372`, `436:14132`, `436:14105` |
| Spacing/ml | 3 | yes (32px) | yes | `2147:20`, `410:2133`, `422:13691` |
| Spacing/xs | 3 | yes (4px) | yes | `2146:315`, `2146:10892`, `2146:10899` |
| 1px | 1 | no, no variable has this value | no | `946:3591` |
| Spacing/xl | 1 | yes (48px) | yes | `422:13690` |
| 14px | 1 | no, no variable has this value | no | `2218:610` |
| 44px | 1 | no, no variable has this value | yes | `563:7961` |

**Corner radius**

| Value | Count | Bound to a variable? | On the 4px grid? | Example nodes |
|---|---|---|---|---|
| 8px | 176 | no (equals `Spacing/s`) | yes | `814:16406`, `814:16406(child)`, `374:4441`, `374:4430` |
| Spacing/xs | 82 | yes (4px) | yes | `814:16406(child)`, `421:31036(child)`, `421:31051(child)`, `421:31006(child)` |
| 4px | 23 | no (equals `Spacing/xs`, `Radius/s`) | yes | `374:4365`, `374:4370`, `414:20692(child)`, `354:1907` |
| 10px | 23 | no (equals `Radius/m`) | no | `2220:623`, `2220:819`, `2220:820`, `2220:909` |
| Spacing/sm | 22 | yes (16px) | yes | `411:2800`, `560:14179`, `560:14185`, `560:14191` |
| Radius System/rounded-full | 16 | yes (9999px) | no | `946:3570`, `946:3568`, `946:3566`, `946:3564` |
| 3px | 12 | no, no variable has this value | no | `354:1853`, `354:1857`, `354:1861`, `354:1866` |
| 9999px | 8 | no (equals `Radius System/rounded-full`) | no | `946:3557(child)`, `946:3555(child)`, `946:3553(child)`, `946:3551(child)` |
| 6px | 8 | no (equals `Radius/sm`) | no | `307:76785`, `307:76759`, `307:76795`, `307:76799` |
| Radius/m | 7 | yes (10px) | no | `2147:29`, `2147:31`, `2146:314`, `2146:10891` |
| 5px | 5 | no, no variable has this value | no | `946:3649`, `2220:625`, `2220:821`, `2220:945` |
| Spacing/s | 5 | yes (8px) | yes | `563:7973`, `563:7972`, `563:7463`, `563:7264` |
| 100px | 4 | no, no variable has this value | yes | `440:34794`, `441:14433`, `440:34800`, `441:14427` |
| Radius/Round | 3 | yes (999px) | no | `946:3595`, `946:3589`, `2148:32` |
| 36px | 3 | no, no variable has this value | yes | `436:14869(child)`, `436:14852`, `436:14826` |
| Top-left | 3 | n/a | n/a | `2220:624`, `2218:610`, `2220:696` |
| 2.77px | 3 | no, no variable has this value | no | `354:1512`, `354:1536`, `354:1560` |
| 7.2px | 3 | no, no variable has this value | no | `354:1513`, `354:1537`, `354:1561` |
| Radius/sm | 2 | yes (6px) | no | `374:4362`, `422:13698(child)` |
| 32px | 2 | no (equals `Spacing/ml`) | yes | `2216:593`, `2218:618` |
| 12px | 2 | no, no variable has this value | yes | `563:7961`, `563:7925` |
| Radius/s | 2 | yes (4px) | yes | `354:1859`, `354:1863` |
| Radius/ml | 1 | yes (16px) | yes | `2147:20` |

**Stroke width**

| Value | Count | Bound to a variable? | On the 4px grid? | Example nodes |
|---|---|---|---|---|
| 1px | 163 | no, no variable has this value | n/a | `814:16406(child)`, `374:4441`, `374:4430`, `374:4419` |
| 1.5px | 95 | no, no variable has this value | n/a | `946:3600(child)`, `946:3594(child)`, `2146:10898`, `946:3660` |
| 2px | 14 | no (equals `Spacing/xxs`) | n/a | `436:14864(child)`, `420:21501(child)`, `2230:698`, `307:76785(child)` |
| 1.67px | 9 | no, no variable has this value | n/a | `374:4368(child)`, `374:4374(child)`, `307:76820(child)`, `307:76812(child)` |
| 0.4px | 9 | no, no variable has this value | n/a | `946:3557(child)`, `946:3555(child)`, `946:3553(child)`, `946:3551(child)` |
| 0.75px | 4 | no, no variable has this value | n/a | `440:34795`, `441:14434`, `440:34801`, `441:14428` |
| 1.8px | 2 | no, no variable has this value | n/a | `2249:8085`, `2249:8081` |
| 3px | 2 | no, no variable has this value | n/a | `2220:941`, `2220:1001` |
| 1.4px | 2 | no, no variable has this value | n/a | `563:7967`, `563:7210` |
| 0.5px | 1 | no, no variable has this value | n/a | `297:17360(child)` |

## 6. Components

### 6.1 Inventory: every component set and standalone component

States checked: default, hover, focus, pressed/active, disabled, loading, error. "Selected" is not counted as focus or pressed. Input `State=Destructive` is counted as error.


#### DRAFT - DANIEL (`68:324`): 82 component sets, 201 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Desktop - Container | `263:6962` | 2 | Property 1: Default, Phone - Container | n/a (no State property) | n/a |
| Base Avatar | `423:14613` | 22 | Type: Icon, Letter, Images; Size: Huge, Extra Large, Large, Medium, Small, Extra Small, Tiny | n/a (no State property) | n/a |
| Full_length_Avatar | `423:14658` | 2 | Size: Large - Default, Medium | n/a (no State property) | n/a |
| Wallet Add | `423:16792` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Wallet | `423:16812` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Receipt | `423:16830` | 2 | Property 1: linear, cc | n/a (no State property) | n/a |
| Percentage | `423:16847` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Profile | `423:16868` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| 2users | `423:16873` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| User_Edit | `423:16878` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| People | `423:16883` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| User | `423:16888` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Info_Circle | `423:16897` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Danger | `423:16912` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Cake | `423:16927` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Search_Filter | `423:16949` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Home | `423:16962` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Tag_Cross | `423:16975` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Menu | `423:16989` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Add | `423:17005` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Tick | `423:17019` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Minus | `423:17032` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Close | `423:17045` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| More | `423:17059` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Home | `423:17076` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Flag | `423:17089` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Delete | `423:17103` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Star | `423:17121` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Folder | `423:17133` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Medal | `423:17145` | 3 | Property 1: linear, bulk, Color/Accent | n/a (no State property) | n/a |
| Heart | `423:17164` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Like | `423:17176` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Dislike | `423:17189` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Medal_Star | `423:17202` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Timer | `423:17217` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Calendar | `423:17230` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Calendar_Tick | `423:17263` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Document | `423:17288` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Document_Text | `423:17301` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Category | `423:17318` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Notification | `423:17335` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Save/Bookmark | `423:17350` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Settings | `423:17364` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Edit | `423:17377` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Copy | `423:17392` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Paste | `423:17409` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Briefcase | `1292:2133` | 2 | Type: Linear, Bulk | n/a (no State property) | n/a |
| Arrange02 | `423:17426` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrange | `423:17431` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Reload | `423:17436` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Refresh_Right | `423:17441` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Download | `423:17446` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrow_Square_Up | `423:17451` | 3 | Property 1: linear, Linear/NoSquare, bulk | n/a (no State property) | n/a |
| Arrow_Square_Down | `423:17458` | 3 | Property 1: linear, Linear/NoSquare, bulk | n/a (no State property) | n/a |
| Arrow_Square_Left | `423:17465` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrow_Square_Right | `423:17470` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_right | `423:17475` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_Left | `423:17480` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_up | `423:17485` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Arrow_Down | `423:17490` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Send | `423:17499` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Message | `423:17517` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Mail | `423:17530` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Mail_Notification | `423:17544` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Globe | `423:17565` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Location_Slash | `423:17570` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Location | `423:17575` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Map | `423:17580` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Lock | `423:17589` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Eye | `423:17594` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Eye_Slash | `423:17599` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Security/Safe | `423:17604` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Password | `423:17609` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Key | `423:17614` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Money 01 | `1292:1667` | 2 | Type: Linear, Bulk | n/a (no State property) | n/a |
| Money 02 | `1292:1972` | 2 | Type: Linear, Bulk | n/a (no State property) | n/a |
| Clock | `1589:1693` | 2 | Type: Linear, Bulk | n/a (no State property) | n/a |
| Card/Small | `427:15296` | 4 | State: Plain, Shadow, Border, Border/Shadow |  | default, hover, focus, pressed/active, disabled, loading, error |
| Card/medium | `427:15310` | 4 | State: Plain, Shadow, border, shadow/border |  | default, hover, focus, pressed/active, disabled, loading, error |
| Card/Large | `427:15324` | 4 | State: Plain, Shadow, Border, Shadow/border |  | default, hover, focus, pressed/active, disabled, loading, error |
| Card | `560:14178` | 10 | Size: Small, Medium, Large; Style: Default, Shadow, Border, Hover | n/a (no State property) | n/a |
| NavBar | `563:7960` | 2 | Size: Full, Folded | n/a (no State property) | n/a |

#### DRAFT - SANDRA (`19:16`): 15 component sets, 247 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Button | `255:1944` | 48 | Type: Primary, Secondary, Tertiary, Default, Outlined, Destructive; Size: Small, Medium, Large; State: Default, Loading, Hover, Selected | default, hover, loading | focus, pressed/active, disabled, error |
| Component 4 | `305:69979` | 10 | State: Disabled, Hover, Focused, Destructive, Default; Type: Input fields, Text area | default, hover, focus, disabled, error | pressed/active, loading |
| Input dropdown/menu item | `295:14015` | 6 | State: Default, Hover, Focus, Disabled; Supporting text: False; Type: Default, With Divider, Highlighted | default, hover, focus, disabled | pressed/active, loading, error |
| _Scroll bar | `295:14037` | 3 | Length: 25%, 50%, 75% | n/a (no State property) | n/a |
| Checkbox | `306:75843` | 44 | Checked: True, False, Default; Size: sm, md; Type: Checkbox, Radio, Check circle, Toggle; State: Focused, Disabled, Hover, Default, Focused/Active | default, hover, focus, pressed/active, disabled | loading, error |
| Badge | `342:1701` | 24 | Type: Primary, Destructive, Warning, Success, Neutral, Secondary-Purple, Succes; Filled: False, True; Property 3: Small, Medium | n/a (no State property) | n/a |
| Button | `353:2732` | 48 | Type: Primary, Secondary, Tertiary, Default, Outlined, Destructive; Size: Small, Medium, Large; State: Default, Loading, Hover, Selected | default, hover, loading | focus, pressed/active, disabled, error |
| Badge | `353:3439` | 24 | Type: Primary, Destructive, Warning, Success, Neutral, Secondary-Purple, Succes; Filled: False, True; Property 3: Small, Medium | n/a (no State property) | n/a |
| Badge | `353:3578` | 24 | Type: Primary, Destructive, Warning, Success, Neutral, Secondary-Purple, Succes; Filled: False, True; Property 3: Small, Medium | n/a (no State property) | n/a |
| Table Cell | `410:2186` | 4 | Type: Table Cell, Header Cell; State: Default, Hover, Selected | default, hover | focus, pressed/active, disabled, loading, error |
| Component 5 | `421:36165` | 3 | Breakpoint: Desktop, Mobile, Breakpoint3 | n/a (no State property) | n/a |
| Pagination | `421:27238` | 2 | Type: Page default; Shape: Square; Breakpoint: Desktop, Mobile | n/a (no State property) | n/a |
| _Pagination number base | `421:31120` | 3 | State: Default, Hover, Focused; Shape: Square | default, hover, focus | pressed/active, disabled, loading, error |
| States | `436:14957` | 2 | Type: Error state, Empty state | n/a (no State property) | n/a |
| Illustration | `436:14868` | 2 | Type: Document - Upload, Document - Search | n/a (no State property) | n/a |

#### DRAFT - ERIC (`1343:16048`): 4 component sets, 10 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Accordion | `2220:625` | 2 | Property 1: Default, Expanded | n/a (no State property) | n/a |
| Space | `2220:821` | 2 | State: Default, Active | default, pressed/active | hover, focus, disabled, loading, error |
| Input | `2220:945` | 4 | State: Default, Active, OTP, OTP Active | default, pressed/active | hover, focus, disabled, loading, error |
| Search | `2230:697` | 2 | State: Default, Active | default, pressed/active | hover, focus, disabled, loading, error |

#### DRAFT - IRENE (`1375:13826`): 75 component sets, 153 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Wallet Add | `1404:15896` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Wallet Add | `2155:10666` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Wallet | `2155:10686` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Receipt | `2155:10704` | 2 | Property 1: linear, cc | n/a (no State property) | n/a |
| Percentage | `2155:10721` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Profile | `2155:10742` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| 2users | `2155:10747` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| User_Edit | `2155:10752` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| People | `2155:10757` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| User | `2155:10762` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Info_Circle | `2155:10771` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Danger | `2155:10786` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Cake | `2155:10801` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Search_Filter | `2155:10823` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Home | `2155:10836` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Tag_Cross | `2155:10849` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Menu | `2155:10863` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Add | `2155:10879` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Tick | `2155:10893` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Minus | `2155:10906` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Close | `2155:10919` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| More | `2155:10933` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Home | `2155:10950` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Flag | `2155:10963` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Delete | `2155:10977` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Star | `2155:10995` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Folder | `2155:11007` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Medal | `2155:11019` | 3 | Property 1: linear, bulk, Color/Accent | n/a (no State property) | n/a |
| Heart | `2155:11038` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Like | `2155:11050` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Dislike | `2155:11063` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Medal_Star | `2155:11076` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Timer | `2155:11091` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Calendar | `2155:11104` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Calendar_Tick | `2155:11137` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Document | `2155:11162` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Document_Text | `2155:11175` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Category | `2155:11192` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Notification | `2155:11209` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Save/Bookmark | `2155:11224` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Settings | `2155:11238` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Edit | `2155:11251` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Copy | `2155:11266` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Paste | `2155:11283` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Briefcase | `2155:11296` | 2 | Type: Linear, Bulk | n/a (no State property) | n/a |
| Arrange02 | `2155:11316` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrange | `2155:11321` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Reload | `2155:11326` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Refresh_Right | `2155:11331` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Download | `2155:11336` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrow_Square_Up | `2155:11341` | 3 | Property 1: linear, Linear/NoSquare, bulk | n/a (no State property) | n/a |
| Arrow_Square_Down | `2155:11348` | 3 | Property 1: linear, Linear/NoSquare, bulk | n/a (no State property) | n/a |
| Arrow_Square_Left | `2155:11355` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrow_Square_Right | `2155:11360` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_right | `2155:11365` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_Left | `2155:11370` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_up | `2155:11375` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Arrow_Down | `2155:11380` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Send | `2155:11389` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Message | `2155:11407` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Mail | `2155:11420` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Mail_Notification | `2155:11434` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Globe | `2155:11455` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Location_Slash | `2155:11460` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Location | `2155:11465` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Map | `2155:11470` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Lock | `2155:11479` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Eye | `2155:11484` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Eye_Slash | `2155:11489` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Security/Safe | `2155:11494` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Password | `2155:11499` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Key | `2155:11504` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Money 01 | `2155:11513` | 2 | Type: Linear, Bulk | n/a (no State property) | n/a |
| Money 02 | `2155:11532` | 2 | Type: Linear, Bulk | n/a (no State property) | n/a |
| Clock | `2155:11555` | 2 | Type: Linear, Bulk | n/a (no State property) | n/a |

#### ~ ICONS (`20:6`): 74 component sets, 151 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Wallet Add | `946:3649` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Wallet | `946:3669` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Receipt | `946:3687` | 2 | Property 1: linear, cc | n/a (no State property) | n/a |
| Percentage | `946:3704` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Profile | `946:3725` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| 2users | `946:3730` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| User_Edit | `946:3735` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| People | `946:3740` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| User | `946:3745` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Info_Circle | `946:3754` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Danger | `946:3769` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Cake | `946:3784` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Search_Filter | `946:3806` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Home | `946:3819` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Tag_Cross | `946:3832` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Menu | `946:3846` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Add | `946:3862` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Tick | `946:3876` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Minus | `946:3889` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Close | `946:3902` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| More | `946:3916` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Home | `946:3933` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Flag | `946:3946` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Delete | `946:3960` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Star | `946:3978` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Folder | `946:3990` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Medal | `946:4002` | 3 | Property 1: linear, bulk, Color/Accent | n/a (no State property) | n/a |
| Heart | `946:4021` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Like | `946:4033` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Dislike | `946:4046` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Medal_Star | `946:4059` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Timer | `946:4074` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Calendar | `946:4087` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Calendar_Tick | `946:4120` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Document | `946:4145` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Document_Text | `946:4158` | 2 | Property 1: bulk, Linear | n/a (no State property) | n/a |
| Category | `946:4175` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Notification | `946:4192` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Save/Bookmark | `946:4207` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Settings | `946:4221` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Edit | `946:4234` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Copy | `946:4249` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Paste | `946:4266` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| Arrange02 | `946:4283` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrange | `946:4288` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Reload | `946:4293` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Refresh_Right | `946:4298` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Download | `946:4303` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrow_Square_Up | `946:4308` | 3 | Property 1: linear, Linear/NoSquare, bulk | n/a (no State property) | n/a |
| Arrow_Square_Down | `946:4315` | 3 | Property 1: linear, Linear/NoSquare, bulk | n/a (no State property) | n/a |
| Arrow_Square_Left | `946:4322` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Arrow_Square_Right | `946:4327` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_right | `946:4332` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_Left | `946:4337` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| arrow_up | `946:4342` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Arrow_Down | `946:4347` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Send | `946:4356` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Message | `946:4374` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Mail | `946:4387` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Phone | `1135:15290` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Mail_Notification | `946:4401` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |
| Globe | `946:4422` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Location_Slash | `946:4427` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Location | `946:4432` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Map | `946:4437` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Lock | `946:4446` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Eye | `946:4451` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Eye_Slash | `946:4456` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Security/Safe | `946:4461` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Password | `946:4466` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Key | `946:4471` | 2 | Property 1: bulk, linear | n/a (no State property) | n/a |
| Play circle | `1864:14548` | 2 | Property 1: Bulk, Linear | n/a (no State property) | n/a |
| search icon | `2249:8083` | 2 | Property 1: Default, Variant2 | n/a (no State property) | n/a |
| Wallet Add | `991:996` | 2 | Property 1: linear, bulk | n/a (no State property) | n/a |

#### ~ BUTTONS ✅ (`20:16`): 1 component sets, 51 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Button | `354:1501` | 51 | Type: Primary, Secondary, Tertiary, Default, Outlined, Destructive; Size: Small, Medium, Large; State: Default, Hover, Disabled, Selected, Loading | default, hover, disabled, loading | focus, pressed/active, error |

#### ~ BADGES (`20:17`): 1 component sets, 24 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Badge | `354:1850` | 24 | Type: Primary, Destructive, Warning, Success, Neutral, Secondary-Purple; Filled: False, True; Size: Small, Medium | n/a (no State property) | n/a |

#### ~ INPUT ✅ (`20:18`): 1 component sets, 10 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Component 4 | `374:4251` | 10 | State: Disabled, Hover, Focused, Destructive, Default; Type: Input fields, Text area | default, hover, focus, disabled, error | pressed/active, loading |

#### ~ DROPDOWNS (`20:19`): 2 component sets, 9 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Input dropdown/menu item | `375:2961` | 6 | State: Default, Hover, Focus, Disabled; Supporting text: False; Type: Default, With Divider, Highlighted | default, hover, focus, disabled | pressed/active, loading, error |
| _Scroll bar | `375:3011` | 3 | Length: 25%, 50%, 75% | n/a (no State property) | n/a |

#### ~ AVATARS (`20:21`): 2 component sets, 24 variants

| Set | Node id | Variants | Variant properties and values | States present | States missing |
|---|---|---|---|---|---|
| Base Avatar | `946:3543` | 22 | Type: Icon, Letter, Images; Size: Huge, Extra Large, Large, Medium, Small, Extra Small, Tiny | n/a (no State property) | n/a |
| Full_length_Avatar | `946:3588` | 2 | Size: Large - Default, Medium | n/a (no State property) | n/a |

#### Standalone components (not in a set)

| Component | Node id | Size | Page | Parent |
|---|---|---|---|---|
| RSSB Logo | `562:16043` | 41x37 | DRAFT - DANIEL | DRAFT - DANIEL |
| Input dropdown menu | `301:54877` | 320x272 | DRAFT - SANDRA | Body |
| Nav Item | `297:20169` | 320x70 | DRAFT - SANDRA | DRAFT - SANDRA |
| Title Header/Design System | `353:2121` | 1436x134 | DRAFT - SANDRA | DRAFT - SANDRA |
| Table Cell Item/Action | `410:2133` | 89x25 | DRAFT - SANDRA | DRAFT - SANDRA |
| @VariableHTypeTemplate | `527:46029` | 38x19 | DRAFT - SANDRA | DRAFT - SANDRA |
| solar:layers-minimalistic-broken | `2220:796` | 20x20 | DRAFT - ERIC | DRAFT - ERIC |
| solar:logout-linear | `2228:1680` | 20x20 | DRAFT - ERIC | Frame 7395 |
| solar:close-circle-bold-duotone | `2220:940` | 20x20 | DRAFT - ERIC | DRAFT - ERIC |
| Button | `815:17556` | 166x40 | ~ BUTTONS ✅ | Frame 7243 |
| Modal | `2147:20` | 440x228 | ~ MODALS ✅ | Scrim |
| Card | `2146:314` | 360x144 | ~ CARDS ✅ | ~ CARDS ✅ |
| Card / With Action | `2146:10891` | 360x172 | ~ CARDS ✅ | ~ CARDS ✅ |
| Card / Selected | `2146:10898` | 360x144 | ~ CARDS ✅ | ~ CARDS ✅ |
| Empty State | `2148:31` | 400x340 | ~ EMPTY STATE | ~ EMPTY STATE |

### 6.2 Component properties (boolean, text, instance-swap)

Read from the Properties panel for the sets read node by node. All values seen are `true`/`false`, so these are booleans. No text or instance-swap properties were seen.

| Component | Node id | Non-variant properties (default value) |
|---|---|---|
| Button | `354:1501` | With Right Icon (true), With Left Icon (false), With Text (true), Tags (false), Loading button (false) |
| Badge | `354:1850` | Close Icon (false) |
| Input "Component 4" | `374:4251` | Show Dropdown, Show Leading Icon, Show Trailing Icon, Show Helper Text, Show Label, Show Avatar, Required, Show Payment Card, Show Currency, Validated, Label, Show Country, With Badge, With Phone number (all false); Optional (true) |
| Input dropdown/menu item | `375:2961` | Show Avatar, Show Leading Icon, Check, Show Label Text (all false) |
| Full_length_Avatar | `946:3588` | Show Avatar (true), Show arrow (true) |
| Checkbox (DRAFT - SANDRA) | `306:75843` | Show Label (false), Show Support Text (false) |
| Table Cell (DRAFT - SANDRA) | `410:2186` | Check Box, Leading Icon, With avatar, Text Label, With Badge, With Actions, With Button, Trailing Icon (false); Text, Category Icon (true) |
| Table Cell Item/Action (DRAFT - SANDRA) | `410:2133` | Show More Icon (false), Show Other Action (true) |
| Card (DRAFT - DANIEL) | `560:14178` | Show/Image (true), Show Button (true) |
| Base Avatar, _Scroll bar, Pagination, States, Illustration, NavBar, Accordion, Space, Input (Eric), Search, icons | | none |
| Card, Card / With Action, Card / Selected, Modal, Empty State | `2146:314`, `2146:10891`, `2146:10898`, `2147:20`, `2148:31` | none (no variant or component properties: three separate components instead of one set) |

### 6.3 Canonical components in detail

**Button `354:1501` (BUTTONS ✅), 51 variants.** Each variant wraps a nested `_Button base` instance. Its main component was not found on any page, so it may live in a library or have been deleted.

| Type | Fill (default) | Label | Heights S / M / L | Radius | Padding | Gap | Notes |
|---|---|---|---|---|---|---|---|
| Primary | `Primary/Primary #3725C7` (hover `#2C1E9F` hard-coded) | `White #FFFFFF` 14/20 700 (Large 16/20) | 36 / 40 / 52 (Loading L 44) | 8px hard-coded | `Spacing/s` x `Spacing/sm` (Large: `Spacing/sm` all sides) | 8px (S Default and Disabled 10px) | Disabled fill `Primary/Primary500`, label `Neutrals/Neutrals200`; Loading label `Primary/Primary300` |
| Secondary | `Neutrals/Neutrals100` (hover `Neutrals/Neutrals200`) | `Primary/Primary` | 36 / 40 / 56 | 8px | `Spacing/s` x `Spacing/sm` | 8px | Large has no `Shadow/xs` |
| Tertiary | none | `Base/Base Black` | 36 / - / - | 8px | as above | 8px | only Small Default and Small Selected exist |
| Default | none | `Base/Base Black`, hover `Primary/Primary` | 36 (Hover only) / 40 / 44 | 8px | as above | 8px | `Type=Default, Size=Small, State=Hover` `354:1624` sits in the Tertiary row |
| Outlined | `Base/Base White`, border `Neutrals/Neutrals200` (`354:1664` border `#E6E9F2` hard-coded) | `Base/Base Black` | 36 / 40 / 56 | 8px | Hover: 8px/14px hard-coded | 8px | Hover variants are built without `_Button base` |
| Destructive | none, border `#F20D0D` hard-coded | `#F20D0D` hard-coded | 36 / 40 / 52 (Selected L 56) | 8px | Hover: 8px/14px hard-coded (L Hover: `Spacing/sm`/14px) | 8px | Hover fill `#FCF1F1` hard-coded (equals `Error/Error50`) |

States: Default, Hover and Selected on every type. Disabled and Loading on Primary only. **No Focus or Pressed state.** "Selected" adds a 3px spread ring (`#D7D3F4`, `#EBEEF5` or `#FEE7E7`), so it may be meant as focus. See open questions.

**Badge `354:1850` (BADGES), 24 variants.** Fills are hard-coded hex on 20 of 24 variants (only `Warning, Filled=False` and `Success, Filled=False` use variables). Radius is `Spacing/xs` (4px) on 22 variants and `Radius/s` (4px) on 2. Labels are DM Sans 600 (a weight no text style has): Small 10/20, Medium 14/24, letter spacing `0px` (other components use `0%`). Small left padding is 16px hard-coded on 5 Small variants and 8px on `354:1859`, against `Spacing/sm` on the others. Max height is bound to `height/h-8` (32px).

**Input "Component 4" `374:4251` (INPUT ✅), 10 variants** (Input fields and Text area x Default, Hover, Focused, Destructive, Disabled). Borders: Default `Neutrals/Neutrals200` (inner `Component 3/Default` `374:4362`, radius `Radius/sm` 6px), Text area `Gray/300 #D0D5DD` (`374:4397`; shown as `? Gray/300` on the Disabled text area `374:4408`), Focused and Hover `Primary/Primary`, Destructive `Error/Error200`. Outer radius 8px hard-coded, padding 10px/14px hard-coded, gap 6px hard-coded. Labels and helper text: DM Sans 500 14/20, `Neutrals/Neutrals500` and `Gray/600`, error text `Error/Error`. 15 boolean properties, many unused by any variant.

**Input dropdown/menu item `375:2961` (DROPDOWNS), 6 variants.** Text `Gray/700 #344054` (library) next to `Neutrals/Neutrals500`. Gaps `Spacing/m`/`Spacing/xxs`. No pressed or selected state; `Type=Highlighted` (72px tall) acts as one.

**_Scroll bar `375:3011`.** Thumb `Neutrals/Neutrals200`, radius 8px, padding 4px.

**Base Avatar `946:3543` (22 variants) and Full_length_Avatar `946:3588` (2 variants).** Radius `Radius System/rounded-full`. Base Avatar has **two variants with the same name** `Type=Images, Size=Medium` (`946:3578`, `946:3580`). Full_length_Avatar uses `Radius/Round` (999px) instead, with padding 10px/13px hard-coded, gap 16/24px, and name 20-24px 700 at line height 120%. The arrow icon is `vuesax/linear/arrow-square-down` with stroke `Neutrals/Neutrals400`.

**Modal `2147:20`, Card `2146:314` / With Action `2146:10891` / Selected `2146:10898`, Empty State `2148:31`.** These are the only canonical components bound to variables throughout (radius `Radius/m` or `Radius/ml`, padding and gap `Spacing/*`, fills `Base/*`, `Neutrals/*`, `Primary/*`, effects `Shadows/Shadow - Float` and `Subtle`). Their text still uses no text style, and three of them use text glyphs as icons: `✕` `2147:26`, `⌕` `2148:33`, `→` in "Learn more →" `2146:10897`. The three cards are separate components rather than one set.

### 6.4 Draft components with no canonical home yet

- **Checkbox / Radio / Check circle / Toggle** `306:75843` (DRAFT - SANDRA, 44 variants). The CHECK BOX & TOGGLES page `20:22` is empty. Checkbox and Radio radii are hard-coded (4, 6, 8, 10, 100px), and so are gaps (8 sm / 12 md / 2px). Toggle has only `Disabled` and `Focused/Active`, with `Checked=Default` (no on/off). Radio sm has no `Checked=True, State=Default` (it has `Focused/Active` instead). Check circle exists only as `Checked=True`.
- **Table Cell** `410:2186`, **Pagination** `421:27238`, **_Pagination number base** `421:31120`, **States** `436:14957`, **Illustration** `436:14868`, **Component 5** `421:36165` (a table with Breakpoint Desktop/Mobile/Breakpoint3), **Nav Item** `297:20169` (DRAFT - SANDRA). PAGINATION ✅ and TABLES ✅ are empty.
- **NavBar** `563:7960` (DRAFT - DANIEL, Size Full/Folded). SIDE NAVIGATION BAR ✅ is empty.
- **Card/Small, Card/medium, Card/Large** `427:15296`, `427:15310`, `427:15324`, and **Card** `560:14178` (10 variants) in DRAFT - DANIEL, which overlap the canonical Cards.
- **Accordion** `2220:625`, **Space** `2220:821`, **Input** `2220:945` (Default, Active, OTP, OTP Active), **Search** `2230:697` (DRAFT - ERIC): every fill, stroke, radius and spacing is hard-coded (`#3725C7`, `#000000`, `#637083`, `#F5F5F5`, `#525B68`, radius 10px/32px), and none is bound to a variable.

### 6.5 Hard-coded fills and strokes (no variable bound)

| Hex | Fill/stroke | Layers | Same value as variable | Nearest variable (if not exact) | Components (subtree key) | Example nodes |
|---|---|---|---|---|---|---|
| `#213672` | fill | 87 | none | not in palette: RSSB logo navy | `562:16043`, `563:7960` | `563:7965(child)`, `563:7924(child)`, `562:16041`, `562:16040`, `562:16039` |
| `#3725C7` | fill | 52 | `Primary/Primary` |  | `2220:625`, `2220:821`, `2220:945`, `354:1501`, `354:1850`, `436:14868` | `436:14869(child)`, `436:14852`, `436:14826`, `2216:593`, `2218:610` |
| `#FFFFFF` | fill | 32 | `Base/Base White` |  | `2220:625`, `2220:821`, `2230:697`, `297:20169`, `354:1850`, `375:2961` | `375:2961`, `375:2995`, `375:3011`, `946:3557(child)`, `946:3555(child)` |
| `#10161D` | fill | 25 | `Base/Base Black` |  | `2220:945`, `354:1501`, `354:1850`, `421:27238` | `421:31036(child)`, `421:31051(child)`, `421:31006(child)`, `421:31021(child)`, `2220:935` |
| `#D7D3F4` | fill | 21 | `Primary/Primary100` |  | `436:14868`, `436:14957` | `436:14869(child)`, `436:14850`, `436:14847`, `436:14844`, `436:14841` |
| `#000000` | fill | 20 | none | `Base/Base Black` #10161D | `2220:625`, `2220:945`, `2230:697`, `560:14178`, `563:7960` | `2216:590`, `2218:611`, `2220:697`, `2220:914`, `2220:930` |
| `#F20D0D` | fill | 18 | `Error/Error` |  | `354:1501` | `354:1707`, `354:1706(child)`, `354:1711`, `354:1710(child)`, `354:1716` |
| `#3725C7` | stroke | 12 | `Primary/Primary` |  | `1864:14548`, `2220:625`, `2220:821`, `2220:945` | `1864:14553`, `2220:624`, `2220:696`, `2220:819`, `2227:1298` |
| `#637083` | fill | 12 | `Neutrals/Neutrals500` |  | `2220:945`, `2230:697` | `2220:911`, `2220:927`, `2220:928`, `2220:933`, `2220:934` |
| `#F1AE1D` | fill | 12 | none | not in palette: RSSB logo gold | `562:16043`, `563:7960` | `563:7965(child)`, `563:7924(child)`, `562:16012`, `562:16011`, `562:16010` |
| `#FFFFFF` | stroke | 9 | `Base/Base White` |  | `2220:625`, `297:20169`, `946:3543` | `946:3557(child)`, `946:3555(child)`, `946:3553(child)`, `946:3551(child)`, `946:3549(child)` |
| `#F20D0D` | stroke | 9 | `Error/Error` |  | `354:1501` | `354:1705`, `354:1709`, `354:1714`, `354:1719`, `354:1723` |
| `#DADADA` | fill | 8 | none | `Neutrals/Neutrals300` #CED2DA | `374:4251` | `374:4365(child)`, `374:4370(child)` |
| `#2E2E2E` | fill | 8 | none | `Base/Base Black` #10161D | `297:20169`, `946:3543` | `946:3557(child)`, `946:3555(child)`, `946:3553(child)`, `946:3551(child)`, `946:3549(child)` |
| `#525B68` | stroke | 8 | none | `Neutrals/Neutrals500` #637083 | `2220:821` | `2227:1263`, `2227:1266`, `2227:1265`, `2227:1264`, `2220:813` |
| `#CC8801` | fill | 8 | none | `Warning/Warning700` #CC8203 | `354:1850` | `354:1860`, `354:1861`, `354:1888`, `354:1891(child)`, `354:1914` |
| `#5521B5` | fill | 8 | `Secondary/Secondary` |  | `354:1850` | `354:1874`, `354:1876`, `354:1901`, `354:1904(child)`, `354:1928` |
| `#2C1E9F` | fill | 6 | `Primary/Primary700` |  | `354:1501` | `354:1517`, `354:1541`, `354:1565`, `354:1513`, `354:1537` |
| `#EBE9F9` | fill | 6 | `Primary/Primary50` |  | `354:1850` | `354:1851`, `354:1854(child)`, `354:1881`, `354:1905`, `354:1908(child)` |
| `#FEE7E7` | fill | 6 | none | `Error/Error50` #FCF1F1 (and the swatch label "#FEE7E7") | `354:1850` | `354:1855`, `354:1858(child)`, `354:1886`, `354:1909`, `354:1912(child)` |
| `#C20A0A` | fill | 6 | `Error/Error700` |  | `354:1850` | `354:1856`, `354:1857`, `354:1883`, `354:1910`, `354:1911` |
| `#15A65E` | fill | 6 | `Success/Success700` |  | `354:1850` | `354:1866`, `354:1892`, `354:1896(child)`, `354:1920`, `354:1946` |
| `#E4E7EC` | fill | 6 | `Neutrals/Neutrals200` |  | `354:1850` | `354:1868`, `354:1872(child)`, `354:1899`, `354:1922`, `354:1926(child)` |
| `#F6F5FF` | fill | 6 | `Secondary/Secondary50` |  | `354:1850` | `354:1873`, `354:1877(child)`, `354:1903`, `354:1927`, `354:1931(child)` |
| `#F9A000` | fill | 4 | none | payment-card logo artwork | `374:4251` | `374:4365(child)`, `374:4370(child)` |
| `#7B61FF` | stroke | 4 | none | Figma component-set outline colour (not a design colour) | `375:2961`, `375:3011`, `421:27238`, `421:31120` | `375:2961`, `375:3011`, `421:27238`, `421:31120` |
| `#8A38F5` | stroke | 4 | none | Figma component-set outline colour (not a design colour) | `2220:625`, `2220:821`, `2220:945`, `2230:697` | `2220:625`, `2220:821`, `2220:945`, `2230:697` |
| `#F5F5F5` | fill | 4 | none | `Neutrals/Neutrals100` #F2F4F7 | `2220:945`, `2230:697` | `2220:909`, `2220:1013`, `2230:698`, `2230:696` |
| `#CED2DA` | stroke | 4 | `Neutrals/Neutrals300` |  | `2220:796` | `2220:792`, `2220:795`, `2220:794`, `2220:793` |
| `#FFF6E6` | fill | 4 | `Warning/Warning50` |  | `354:1850` | `354:1862(child)`, `354:1890`, `354:1916(child)`, `354:1944` |
| `#E8FCF2` | fill | 4 | `Success/Success50` |  | `354:1850` | `354:1867(child)`, `354:1895`, `354:1921(child)`, `354:1949` |
| `#2C1E9F` | stroke | 3 | `Primary/Primary700` |  | `354:1501` | `354:1517`, `354:1541`, `354:1565` |
| `#FCF1F1` | fill | 3 | `Error/Error50` |  | `354:1501` | `354:1709`, `354:1723`, `354:1737` |
| `#FF5E00` | fill | 2 | none | payment-card logo artwork | `374:4251` | `374:4365(child)`, `374:4370(child)` |
| `#6D6DBB` | fill | 2 | none | payment-card logo artwork | `374:4251` | `374:4365(child)`, `374:4370(child)` |
| `#ED0006` | fill | 2 | none | payment-card logo artwork | `374:4251` | `374:4365(child)`, `374:4370(child)` |
| `#8A8FB8` | fill | 2 | none | none | `374:4251` | `374:4369`, `374:4371` |
| `#E4E7EC` | stroke | 2 | `Neutrals/Neutrals200` |  | `421:27238` | `421:27239` |
| `#D9D9D9` | stroke | 2 | none | `Neutrals/Neutrals300` #CED2DA | `263:6962` | `263:6963`, `263:6958` |
| `#C31010` | fill | 2 | none | `Error/Error700` #C20A0A | `354:1850` | `354:1887(child)`, `354:1941(child)` |
| `#F8F8F8` | fill | 1 | none | `Neutrals/Neutrals50` #F9F9FB | `2220:821` | `2220:820` |
| `#525B68` | fill | 1 | none | `Neutrals/Neutrals500` #637083 | `2220:821` | `2220:783` |
| `#E5E7EB` | stroke | 1 | none | `Neutrals/Neutrals200` #E4E7EC | `2230:697` | `2230:698` |
| `#4A4A68` | fill | 1 | none | `Text/Body` #4A4A68 | `560:14178` | `560:14195` |
| `#E6E9F2` | stroke | 1 | none | `Neutrals/Neutrals200` #E4E7EC | `354:1501` | `354:1664` |

### 6.6 Detached instances

Not detectable in view-only mode (see section 0). Frames whose name matches a component but which are FRAME, not INSTANCE, in the metadata: `Modal` frames in DRAFT - IRENE `2155:8845`, `2155:10316`, `2155:10330`, `2155:10502`, `Header navigation` `2156:7220`, `Side_Menu - Officer` `2156:7323`, `Progress_steppers` `2156:7195`. These may be detached copies or one-off builds.

## 7. Assets

- **Logos.** `RSSB Logo` component `562:16043` (41x37, DRAFT - DANIEL), vectors with hard-coded `#213672` (87 fills) and `#F1AE1D` (12 fills). Neither colour is in the variable palette. The Title Header component uses the logo as a bitmap (`Logo`, `image.png`, 86x79.31, e.g. inside `424:488`). The LOGOS page `20:8` is empty, and no product logos (EjoHeza, Ishema, Kwivuza, Imisanzu) exist as components; those names appear only as 404 screen frames on `20:28`.
- **Icons.** 74 component sets / 151 variants on ICONS `20:6`: vuesax-style icons named in mixed case (`Wallet Add`, `Info_Circle`, `arrow_right`, `2users`, `Save/Bookmark`) with `Property 1 = linear | bulk` (one `cc`, two `Linear/NoSquare`, one `Color/Accent`). SVG vectors at 24x24, stroke 1.5px bound to `Primary/Primary` (read on `946:3649`). The set is copied in DRAFT - DANIEL (75 sets) and DRAFT - IRENE (75 sets), and `Home` exists twice in each copy (`946:3819`, `946:3933`). Other icon sources in use: Solar icons from Iconify in DRAFT - ERIC (`solar:layers-minimalistic-broken` `2220:796`, `solar:close-circle-bold-duotone` `2220:940`, `solar:logout-linear` `2228:1680`; strokes `#CED2DA` hard-coded), an `arrow-right` vector inside Button, a stroke-only `search icon` set `2249:8083` (1.8px, `Primary/Primary500`), `Play circle` `1864:14548` (1px), and text glyphs (`✕`, `⌕`, `→`).
- **Illustrations.** `Illustration` set `436:14868` (Document - Upload, Document - Search) in DRAFT - SANDRA: vector, `#D7D3F4` hard-coded, `Primary/Primary300`, linear gradient, `Background blur/sm`. Avatar photos are bitmaps (`IMG`, `image.png`). The 404 screens on `20:28` contain 408 vectors, which are probably illustrations but were not read node by node.
- **Loading indicators.** The LOADING INDICATORS page `20:7` is empty. The only spinner is inside Button Loading (`354:1508` area, `#2C1E9F` hard-coded, radius 2.77px/7.2px). DRAFT - DANIEL has a `Loading Indicators` frame `424:466` that was not read node by node.

## 8. Inconsistencies

Proposals are recommendations for the user to confirm. Nothing was changed.

| # | What is inconsistent | Nodes involved | Conflicting values | Proposed canonical value | Reason |
|---|---|---|---|---|---|
| 1 | **Several "black" colours**, and one variable name with two values | `Base/Base Black`: `354:1412`, `2146:318`, `946:3598` (`#10161D`) vs `946:3129`, `424:488` and `get_variable_defs` 19:63 (`#0A0A0B`); `Neutrals/Neutrals700` `354:1416`; `Neutrals/Base Black` `436:14133`; `Neutral Gray/900` `354:1236`; hard-coded `#000000` `2220:697`, `#2E2E2E` `946:3557`; `Indigo` `560:14182`; `Gray/900` `374:4367` | `#10161D`, `#0A0A0B`, `#141C24`, `#000000`, `#2E2E2E`, `#0E0E2C`, `#101828` | `#10161D` as `neutral/900`, with one alias `text/primary` pointing to it | Most used (97 bound uses) and already the swatch value |
| 2 | **Three "white" variables** plus hard-coded white | `Base/Base White` `2147:20`; `White` `374:4441`; `white` `354:1518`; hard-coded `#FFFFFF` `375:2961` (32 fills, 9 strokes) | same value `#FFFFFF`, three names | `base/white` = `#FFFFFF`, delete `White` and `white` | One name per value; lower-case `white` breaks the naming rule |
| 3 | **Exact duplicate step** in Warning | `Warning/Warning200` `354:1322`, `Warning/Warning300` `354:1326` | both `#FFE3B4`; the swatch label for 300 says `#FFDD99` | Warning300 = `#FFDD99` | Removes the duplicate and matches the documented label |
| 4 | **Swatch labels do not match the fills** on the Colors page | `354:1260`, `354:1277`, `354:1318`, `354:1322`, `354:1326`, `354:1330`, `354:1334`, `354:1338`, `354:1342`, `354:1388`, `354:1412`, `354:1425`, `354:1437`, `354:1462` | e.g. Primary500 label `#5F51D2` vs fill `#4C3BCD`; Error50 `#FEE7E7` vs `#FCF1F1`; Warning600 `#FFAA01` vs `#FFA204`; Warning700 `#CC8800` vs `#CC8203`; Neutral50 `#F9FAFB` vs `#FFFFFF` (`Base/Base White`); Neutral600 `#141C24` vs `#10161D`; Orange50 and Purple50 labels both `#CCEAFF` vs `#FFF6E6` / `#F6F5FF` (full list in 6.5 and `raw/`) | The bound variable value is canonical (except #3); regenerate labels from the variables | The variables are what components consume |
| 5 | **"Secondary - Orange" is the Warning palette re-typed by hand** | `354:1419` row, swatches `354:1425` to `354:1453` | hard-coded `#FFF6E6 #FFECCD #FFE3B4 #FFE3B4 #FFC768 #FFB536 #FFA204 #CC8203` = Warning values, no variables | Remove the Orange row, or make `secondary-orange/*` aliases of `warning/*` | Two names for one palette; no component uses Orange |
| 6 | **Near-duplicate hard-coded colours** next to existing tokens | Badges `354:1860` `#CC8801`, `354:1887` `#C31010`, `354:1855` `#FEE7E7`; Button `354:1664` `#E6E9F2`, rings `#EBEEF5`; DRAFT - ERIC `2220:909` `#F5F5F5`, `2220:820` `#F8F8F8`, `2220:783` `#525B68`, `2230:698` `#E5E7EB`; container `263:6958` `#D9D9D9` | `#CC8801` vs `Warning/Warning700` `#CC8203`; `#C31010` vs `Error/Error700` `#C20A0A`; `#FEE7E7` vs `Error/Error50` `#FCF1F1`; `#E6E9F2`/`#E5E7EB` vs `Neutrals/Neutrals200` `#E4E7EC`; `#F5F5F5` vs `Neutrals/Neutrals100` `#F2F4F7`; `#F8F8F8` vs `Neutrals/Neutrals50` `#F9F9FB`; `#525B68` vs `Neutrals/Neutrals500` `#637083`; `#D9D9D9` vs `Neutrals/Neutrals300` `#CED2DA` | Snap each to the nearest variable listed | Differences are invisible but split the palette |
| 7 | **Two neutral scales** (local `Neutrals/*` and library `Gray/*`) | `Gray/100` `374:4365`, `Gray/200` `421:27272`, `Gray/300` `374:4397`, `Gray/500` `374:4420`, `Gray/600` `374:4399`, `Gray/700` `375:2967`, `Gray/900` `374:4367` | `Gray/100 #F2F4F7` = `Neutrals100`; `Gray/200 #EAECF0` vs `#E4E7EC`; `Gray/300 #D0D5DD` vs `#CED2DA`; `Gray/500 #667085` vs `#637083`; `Gray/900 #101828` vs `#10161D`; two show a "?" missing-library marker | Use `Neutrals/*` only and rebind the 7 `Gray/*` uses | `Gray/*` is an external kit and partly missing |
| 8 | **Neutral scale has a gap and a duplicate**, plus extra off-scale tints | `Neutrals/Neutrals*` (no 600), `Primary/Primary00` `560:14179`, `Primary/Primary10` `417:5113`, `Neutrals/Neutrals50` `374:4408` | no `Neutrals600`; the 600 swatch uses `Base/Base Black`; 700 = Base Black; `Primary00 #FCFBFE`, `Primary10 #F9F8FD`, `Neutrals50 #F9F9FB` are three near-white tints | Add `neutral/600` (value to pick, e.g. the label `#141C24` from Neutral Gray/900) and drop `Primary00` and `Primary10` in favour of `Neutrals50` | Complete 50 to 900 steps, no invisible tints |
| 9 | **Colour names mix conventions** | all colour variables | `Primary/Primary` (600 step with no number) vs `Primary/Primary500`; `Base/Base Black` (repeated prefix); `Neutrals/` vs `Neutral Gray/` vs `Gray/`; `White`/`white`; `Indigo`; `Text/Body` | `color/{family}/{50..900}` for primitives (Primary600 instead of `Primary/Primary`), plus a semantic layer (`text/*`, `bg/*`, `border/*`) | Predictable names; the team's own naming note asks for unified names |
| 10 | **Spacing names out of order, and one duplicate** | `Spacing/sm` `354:1503` (16px), `Spacing/base` `422:13691` (16px), `Spacing/s` (8px), `Spacing/m` (24px) | `sm`=16 is bigger than `s`=8 and sits next to `m`=24; `base` = `sm` = 16 | Numeric names `space/2, 4, 8, 12, 16, 24, 32, 40, 48, 64`, adding the missing 12 | Removes ambiguity; 12 is used hard-coded 37 times |
| 11 | **Off-scale hard-coded spacing** | Button hover `354:1709`/`354:1723`/`354:1737` (padding 14px); Input `374:4441` (padding 10px/14px, gap 6px); Dropdown `375:2964` (gap 10px); Badge `354:1853` (padding 2.25px), `354:1907` (3px); Avatar `946:3589` (13px), `946:3568` (17px); Card `560:14198` (gap 15px); Spinner `354:1513` (3.69px/6.75px) | padding 14 (57), 10 (27), 12 (20), 20 (10), 2.25 (12), 3 (12), 3.69 (6), 6.75 (6), 13, 17; gap 10 (85), 6 (47), 20 (18), 12 (17), 15 (10), 14, 44, 1 | 4px grid: 10→8, 14→16, 15→16, 6→8 (or 4), 20→24, 13→12, 17→16, 2.25/3→4; bind all to `space/*` | Daniel's note sets a 4px grid; 14px vs `Spacing/sm` 16px differs inside the same Button set |
| 12 | **Radius bound to spacing variables** | Badges `354:1851` (`Spacing/xs`), Pagination `421:31006` (`Spacing/xs`), Card `560:14179` (`Spacing/sm`), NavBar `563:7973` (`Spacing/s`) | 109 radii use `Spacing/*` vs 31 using `Radius/*` or `Radius System/*` | Bind radii only to `radius/*` | Spacing and radius scales must change independently |
| 13 | **Radius scale does not fit what is used** | Button `354:1502` (8px, 176 uses), Card `2146:314` (`Radius/m` 10), Input inner `374:4362` (`Radius/sm` 6), Badge `354:1859` (`Radius/s` 4), checkbox `307:76785` (6px), `307:76732` (10px), toggle `440:34794` (100px), badge icon `354:1853` (3px), spinner `354:1512` (2.77px/7.2px) | tokens 4/6/10/16 but the most used radius is 8px, which has no token; also 3, 5, 6, 10, 12, 32, 36, 100px hard-coded | `radius/sm 4`, `radius/md 8`, `radius/lg 12`, `radius/xl 16`, `radius/full 9999` | 8 is the dominant control radius; even values (team rule "multiples of 2") |
| 14 | **Two "fully round" radius variables** | `Radius/Round` `2148:32`, `946:3595`; `Radius System/rounded-full` `946:3544`; hard-coded `9999px` `946:3557`, `100px` `441:14427` | 999px vs 9999px vs 100px; two collections (`Radius/` and `Radius System/`) | `radius/full` = 9999px in one collection | One token for pills and avatars |
| 15 | **Button sizes are not consistent across types** | Large: Primary `354:1550` 52, Secondary `354:1604` 56, Outlined `354:1691` 56, Default `354:1649` 44, Destructive `354:1732` 52 / Selected `354:1741` 56, Primary Loading `354:1555` 44 | Large height 44 / 52 / 56; Large label 16/20 on Primary only, 14/20 elsewhere; gap 10px on `354:1502` and `1787:14073`, 8px elsewhere | S 36 / M 40 / L 48 for every type, label 14/20 for S and M and 16/24 for L, gap 8 (`space/8`) | One height per size; 48 is on the 8px grid |
| 16 | **Button variants built differently** | Outlined Hover `354:1669`, `354:1682`, `354:1695`; Destructive Hover `354:1709`, `354:1723`, `354:1737` | these 6 have padding and fill on the variant frame itself (8px/14px, `#FCF1F1`), not on the nested `_Button base` the other 45 use; no `_Button base` main component exists in this file (it is a remote or deleted component) | Rebuild all 51 on one structure (a single auto-layout frame, no hidden base) | Hidden or remote base components break overrides |
| 17 | **Button naming collisions** | `354:1624` `Type=Default, Size=Small, State=Hover` (sits in the Tertiary row); Tertiary has only `354:1619`, `354:1629` | `Type=Default` collides with `State=Default`; Tertiary has 2 of 15 variants; Default has no Small Default | Rename `Type=Default` to `Type=Ghost` (or merge with Tertiary) and fill the matrix | Unambiguous variant names, complete matrix |
| 18 | **Loading is both a state and a boolean** | Button `354:1501` | `State=Loading` (3 variants) and boolean `Loading button` | Keep `State=Loading`, delete the boolean | Sandra's note: "Loading will go to state instead of Type" |
| 19 | **Missing interactive states** (canonical) | Button `354:1501`; Input `374:4251`; Dropdown item `375:2961`; Badge `354:1850`; Cards `2146:314`/`10891`/`10898` | Button: no Focus, no Pressed, Disabled and Loading only on Primary. Input: no Filled/Pressed, Loading n/a. Dropdown item: no Pressed/Selected (only `Type=Highlighted`), Disabled only on Default type. Cards: no Hover/Focus (Selected is a separate component) | Button: Default, Hover, Focus, Pressed, Disabled, Loading on every type. Input: Default, Hover, Focus, Filled, Disabled, Error. Dropdown item: Default, Hover, Focus, Selected, Disabled. Card set: Default, Hover, Focus, Selected | WCAG needs a visible focus state; every type needs disabled |
| 20 | **Missing states in draft-only components** | Checkbox `306:75843`; Table Cell `410:2186`; `_Pagination number base` `421:31120`; Eric's Input `2220:945`, Search `2230:697`, Space `2220:821` | Toggle only Disabled and Focused/Active with `Checked=Default` (no on/off); Radio sm has no `True/Default`; Check circle has no unchecked; no Error state anywhere; Table cell has no Focus; Pagination has no Active or Disabled; Eric's components have only Default/Active | Checkbox/Radio/Toggle: Checked × Default, Hover, Focus, Disabled, Error; Pagination: Default, Hover, Focus, Active, Disabled | Needed before these move to their (empty) canonical pages |
| 21 | **"Selected" used where Focus is expected** | Button `354:1521`, `354:1545`, `354:1569`, `354:1629`, `354:1674`, `354:1714` | Selected = 3px spread ring `#D7D3F4` / `#EBEEF5` / `#FEE7E7` (1.16 to 1.45:1 against white) | Rename to `State=Focus` with a 2px ring in `Primary/Primary` (9.33:1) offset 2px; add a separate Pressed | The ring reads as focus but fails 3:1 |
| 22 | **Components not using variables** | DRAFT - ERIC Accordion `2220:625`, Space `2220:821`, Input `2220:945`, Search `2230:697` (0 bound values); Badge `354:1850` (20 of 24 variant fills hard-coded); Button Destructive `354:1704`–`354:1742` (`#F20D0D` hard-coded); Illustration `436:14868` (`#D7D3F4`); Card `560:14178` (`#3725C7`, `#000000`) | 45 distinct hard-coded colour/role pairs, 444 hard-coded fill or stroke uses in the components read (6.5) | Bind every fill, stroke, radius and spacing to a variable | Theming and dark mode are impossible otherwise |
| 23 | **Text styles exist but components do not use them** | Button text `354:1504`, Badge `354:1852`, Input `374:4437`, Dropdown `375:2967`, Modal `2147:25`, Card `2146:318`, Empty State `2148:34` | 344 of 368 component text layers have no style, including 64 layers at 14/20 700 (= `Body/Caption Bold`) and 50 at 14/20 500 (= `Body/Caption Medium`) | Apply the matching style everywhere; add `Body/Label XS` 10/16 Bold for button tags and small badges | Type changes must propagate |
| 24 | **Text with no matching style, and a weight no style has** | Badges `354:1852` (10/20 600), `354:1906` (14/24 600); Button tag `631:38822` (10/16 700); Eric `2220:911` (14/100%); Avatar `946:3598` (20/120%); Input `374:4361` (34px / 0px line height) | weight 600 used in 24 badge labels; line heights 100%, 120%, 150%, 0px mixed with px | Snap to existing styles (600 → 700 Bold); line heights in px | One set of type tokens |
| 25 | **Letter spacing units mixed** | Badges `354:1852` (`0px`), Title Header `946:3129` (`0px`) vs everything else `0%`; docs say "Auto" | `0px` / `0%` / "Auto" | `0%` | Single unit; the docs should say 0% |
| 26 | **Typography docs disagree with the styles** | `946:3154`, `946:3193`, `946:3507`, `946:3429` | Display 1 LH label 150 vs 160px; Heading 2 label 55 vs 60px; Mobile Content Regular label 16 vs 15.96px; Mobile Feature Bold label 20.5 vs 20.52px (siblings 20.5) | The style values (160, 60), but round 15.96→16 and 20.52→20 (or 20.5 consistently) | Docs must match; fractional line heights render inconsistently |
| 27 | **Text style set is uneven** | style list (`Body/Highlight Medium`, `Mobile/Headings/Heading 2_Hero`) | `Highlight Medium` 18/120 (line height probably %, other styles in px; not documented); desktop Body has no Footnote/Highlight Bold, Mobile has no Heading 1 or Display 2; `Heading 2_Hero` uses an underscore and a suffix only on mobile | Mirror desktop and mobile names (`Heading 2` on both), express all line heights in px, document every style | Predictable responsive pairs |
| 28 | **Three font families** | Inter `946:3145` (145 doc labels); Roboto `946:3134`, `424:506`; DM Sans everywhere else | DM Sans / Inter / Roboto; the "Primary" font label itself is set in Roboto | DM Sans only | It is the only family in the styles |
| 29 | **Effects: local, remote and ad hoc shadows mixed** | `Shadows/Shadow - Float` `2147:20`; `Shadows/Shadow - Subtle` `2146:314`; remote `Shadow/xs` `354:1503`, `Shadow/xl` `436:14817`, `Drop Shadow/xs` `374:4363`; unstyled Card `427:15297` (X5 Y5 Blur14 Spread7 `#000000` 5%), Eric `2220:819` (Y4 Blur30 `#D9D9D9` 25%) | 2 local styles, 4 library styles (two with identical values), 6+ unstyled recipes; offsets of 5px break the team's "multiples of grid" note | Three local elevation styles, `elevation/1` = 0/1/2 `#101828` 5%, `elevation/2` = 0/4/8, `elevation/3` = 0/8/24, plus a `focus-ring` style | Elevation as tokens; offsets on the 4px grid |
| 30 | **Stroke rule not followed** | Avatar arrow `946:3600` (`Neutrals400`), Button `354:1503` (`Primary/Primary`), Checkbox `306:75098` (`Neutrals300`), Text area `374:4397` (`Gray/300`) | Sandra's note says "For all strokes we use 200 shades"; strokes in use: `Neutrals400` (80), `Primary/Primary` (59), `Primary100` (39), `Neutrals200` (28), `Neutrals300` (28) | Neutral borders: `Neutrals300` minimum for inputs and controls (see #35); decorative dividers `Neutrals200` | The 200 shade fails 3:1 for control borders |
| 31 | **Stroke widths vary** | Icons `946:3660` (1.5px), Check icon `306:74930` (1.67px), search icon `2249:8085` (1.8px), toggle `441:14428` (0.75px), avatar `946:3557` (0.4px), Eric `2220:941` (3px) | 0.4, 0.5, 0.75, 1, 1.4, 1.5, 1.67, 1.8, 2, 3px | 1px for UI borders, 2px for focus, 1.5px for 24px icons | Fewer, intentional widths |
| 32 | **Duplicate component sets** | Icons: ICONS `946:3649`… vs DRAFT - DANIEL `423:16792`… vs DRAFT - IRENE `2155:10666`…; `Wallet Add` twice on ICONS (`946:3649`, `991:996`); `Home` twice per copy (`946:3819`, `946:3933`); Button `255:1944`, `353:2732` vs `354:1501`; Badge `342:1701`, `353:3439`, `353:3578` vs `354:1850`; Input `305:69979` vs `374:4251`; Avatars `423:14613`, `423:14658` vs `946:3543`, `946:3588`; Cards `427:15296`, `427:15310`, `427:15324`, `560:14178` vs `2146:314` | the same component up to 4 times; 175 draft sets vs 82 canonical | Keep the canonical page version; move the drafts to 💎 ARCHIVED 💎 or delete them after sign-off | One source of truth for instances |
| 33 | **Duplicate variant inside a set** | Base Avatar `946:3578`, `946:3580` | both named `Type=Images, Size=Medium` | Delete one or make it `Size=Medium, Variant=Stack` | Figma treats duplicate names as a set error |
| 34 | **Mixed naming conventions** (components, properties, pages) | `Component 4` `374:4251`, `Component 5` `421:36165`, `Component 3/Default` `374:4362`; `Property 1` (icons, `2220:625`, `263:6962`); `Property 3` (`342:1701`); value case `linear`/`Linear`/`bulk`/`Bulk`; sizes `sm`/`md` (`306:75843`) vs `Small`/`Medium` vs `Huge`/`Extra Large`/`Tiny` vs `Large - Default`; typos `Succes` (`342:1701`), `Checbox` (`1428:14178`), `TYPOGRAHY` (`20:5`), `Autentication` (`564:1625`), `pallete` (`354:1237`); `Full_length_Avatar`, `_Scroll bar`, `Arrow_Square_Up`, `arrow_right`, `2users` | Title Case, snake_case, lower case, numbering and abbreviations together | Sets in Title Case with "/" grouping (`Input/Text Field`); properties `Type`, `Size`, `State`; values Title Case; sizes `Small`/`Medium`/`Large` (+`XSmall`, `XLarge`); fix typos | Matches the team's naming note ("write in full", "/" grouping, no abbreviations) |
| 35 | **Text contrast failures** | see 8.1: Badge Warning `354:1859`, `354:1888`; Badge Success `354:1863`, `354:1892`; Destructive button `354:1705`; Error text `374:4440`; Loading label `354:1508`; `Neutrals400` text `2147:26`, `946:3599`; Colors page white labels `354:1249` etc. | 1.24 to 4.34:1 against the 4.5:1 minimum | Text on white: Error text → `Error/Error700` `#C20A0A` (6.28:1 on white); Warning text → a new `Warning/Warning800` (value to pick, ≥4.5:1 on `Warning100`); Success text → a new `Success/Success800` (≥4.5:1 on `Success200`); badge fills use 700 steps with white text only when ≥4.5:1; secondary text minimum `Neutrals500` `#637083` (5.03:1) | AA for 10-16px text |
| 36 | **UI mark contrast failures** | Checkbox border `306:75098`; Input border `374:4362`; Text area `374:4397`; Error border `374:4441`; Outlined button `354:1665`; focus rings `354:1522`, `354:1630`; scrollbar `375:3014`; toggle `441:14428`; `Success/Success` and `Warning/Warning` as marks | 1.16 to 2.37:1 against the 3:1 minimum | Control borders `Neutrals400` `#97A1AF` is 2.61:1 and still fails, so a new darker neutral border token is needed (≥3:1, e.g. the `Neutrals500` `#637083` 5.03:1); error border `Error/Error` (4.34:1); focus ring `Primary/Primary` | WCAG 1.4.11 non-text contrast |
| 37 | **Pages marked done (✅) are empty, or the components live elsewhere** | `20:39`, `20:40`, `20:44`, `20:45`, `20:53`, `20:55` (empty); MODALS ✅ `20:38` and CARDS ✅ `20:43` hold only 1 and 3 new components; the real Table/Pagination/NavBar/Checkbox are in drafts | ✅ status vs content | ✅ only when the page holds the published component with every state | The ✅ marks currently mislead |
| 38 | **Duplicate and misspelled page names** | `~ PROGRESS INDICATORS` `20:24` and `~ PROGRESS INDICATORS ✅` `20:55`; `~ TYPOGRAHY` `20:5`; `~TOOLTIPS` `20:23` (no space) | two pages for one topic; typos | One `Progress Indicators` page under Shared Components; `Typography`; `~ Tooltips` | Clean navigation |
| 39 | **Icon sources mixed, and text glyphs used as icons** | vuesax set `946:3649`; Solar `2220:796`, `2220:940`, `2228:1680`; button `arrow-right` `354:1743`; `search icon` `2249:8083`; glyphs `2147:26` (✕), `2148:33` (⌕), `2146:10897` (→) | 3+ icon families; stroke widths 1, 1.5, 1.8px; glyphs that depend on the font | vuesax linear (default) and bulk (emphasis) at 24px, 1.5px stroke, colour bound to a variable; replace the glyphs with icon instances | Daniel's note asks for uniform icons |
| 40 | **Brand colour not in the palette** | RSSB Logo `562:16043`, NavBar `563:7965` | logo navy `#213672` and gold `#F1AE1D` are hard-coded (99 fills); UI primary is indigo `#3725C7`; Sandra's notes propose green + RSSB blue gradients for products | Add `brand/navy` `#213672` and `brand/gold` `#F1AE1D` as primitives (logo only) pending decision Q1 | Brand assets should be tokenised too |


### 8.1 Contrast checks (WCAG 2.x, single mode)

Text needs 4.5:1. All component text is 10-16px, so the 3:1 large-text allowance does not apply. UI marks (borders that identify a control, focus indicators, icons) need 3:1. Only one mode could be read; dark mode values (if any exist) are unread.

| # | Pair | Foreground | Background | Ratio | Result | Kind | Nodes |
|---|---|---|---|---|---|---|---|
| 1 | Button Destructive label on white (Default/Selected) | `#F20D0D` | `#FFFFFF` | 4.34:1 | FAIL | text 14/700 | `354:1705`, `354:1714`, `354:1719`, `354:1728`, `354:1733`, `354:1742` |
| 2 | Button Destructive Hover label on #FCF1F1 | `#F20D0D` | `#FCF1F1` | 3.92:1 | FAIL | text 14/700 | `354:1709`, `354:1723`, `354:1737` |
| 3 | Button Primary Disabled label Neutrals200 on Primary500 | `#E4E7EC` | `#4C3BCD` | 6.02:1 | PASS (disabled text is exempt anyway) | text 14/700 (disabled, exempt) | `1787:14074`, `1787:13959`, `1787:13966` |
| 4 | Button Primary Loading label Primary300 on Primary | `#AFA8E9` | `#3725C7` | 4.26:1 | FAIL | text 14/700 | `354:1508`, `354:1532`, `354:1556` |
| 5 | Button Primary label White on Primary | `#FFFFFF` | `#3725C7` | 9.33:1 | PASS | text 14/700 | `354:1503` |
| 6 | Button Primary Hover label White on #2C1E9F | `#FFFFFF` | `#2C1E9F` | 11.71:1 | PASS | text 14/700 | `354:1517` |
| 7 | Button Primary Selected label White on Primary500 | `#FFFFFF` | `#4C3BCD` | 7.46:1 | PASS | text 14/700 | `354:1522` |
| 8 | Button Secondary label Primary on Neutrals100 | `#3725C7` | `#F2F4F7` | 8.46:1 | PASS | text 14/700 | `354:1575` |
| 9 | Button Secondary Hover label Primary on Neutrals200 | `#3725C7` | `#E4E7EC` | 7.52:1 | PASS | text 14/700 | `354:1580` |
| 10 | Badge Warning (outline) #CC8801 on Warning100 | `#CC8801` | `#FFECCD` | 2.56:1 | FAIL | text 10-14/600 | `354:1859`, `354:1913` |
| 11 | Badge Warning (filled) White on #CC8801 | `#FFFFFF` | `#CC8801` | 2.96:1 | FAIL | text 10-14/600 | `354:1888`, `354:1942` |
| 12 | Badge Success (outline) Success700 on Success200 | `#15A65E` | `#BAF5D8` | 2.58:1 | FAIL | text 10-14/600 | `354:1863`, `354:1917` |
| 13 | Badge Success (filled) White on #15A65E | `#FFFFFF` | `#15A65E` | 3.16:1 | FAIL | text 10-14/600 | `354:1892`, `354:1946` |
| 14 | Badge Destructive (outline) #C20A0A on #FEE7E7 | `#C20A0A` | `#FEE7E7` | 5.33:1 | PASS | text 10-14/600 | `354:1855`, `354:1909` |
| 15 | Badge Destructive (filled) White on #C20A0A | `#FFFFFF` | `#C20A0A` | 6.28:1 | PASS | text | `354:1883`, `354:1937` |
| 16 | Badge Primary (outline) #3725C7 on #EBE9F9 | `#3725C7` | `#EBE9F9` | 7.80:1 | PASS | text | `354:1851`, `354:1905` |
| 17 | Badge Purple (outline) #5521B5 on #F6F5FF | `#5521B5` | `#F6F5FF` | 8.55:1 | PASS | text | `354:1873`, `354:1927` |
| 18 | Badge Neutral (outline) #10161D on #E4E7EC | `#10161D` | `#E4E7EC` | 14.67:1 | PASS | text | `354:1868`, `354:1922` |
| 19 | Input error message Error on white | `#F20D0D` | `#FFFFFF` | 4.34:1 | FAIL | text 14/500 | `374:4440` |
| 20 | Placeholder/helper Neutrals500 on white | `#637083` | `#FFFFFF` | 5.03:1 | PASS | text 14/400-500 | `374:4437`, `2146:319` |
| 21 | Neutrals400 text on white (modal close, avatar role, header subtitle) | `#97A1AF` | `#FFFFFF` | 2.61:1 | FAIL | text 12-30px | `2147:26`, `946:3599`, `946:3593` |
| 22 | Text-area placeholder Gray/500 on white | `#667085` | `#FFFFFF` | 4.97:1 | PASS | text | `374:4420` |
| 23 | Card eyebrow Primary on white | `#3725C7` | `#FFFFFF` | 9.33:1 | PASS | text 12/700 | `2146:317` |
| 24 | Swatch label White on Primary200 (documentation, Colors page) | `#FFFFFF` | `#C3BEEE` | 1.76:1 | FAIL | text 14 (docs) | `354:1249` |
| 25 | Swatch label White on Primary300 (documentation, Colors page) | `#FFFFFF` | `#AFA8E9` | 2.19:1 | FAIL | text (docs) | `354:1253` |
| 26 | Swatch label White on Primary400 (documentation, Colors page) | `#FFFFFF` | `#877CDD` | 3.53:1 | FAIL | text (docs) | `354:1257` |
| 27 | Swatch label White on Error400 (documentation, Colors page) | `#FFFFFF` | `#F76E6E` | 2.83:1 | FAIL | text (docs) | `354:1294` |
| 28 | Swatch label White on Error500 (documentation, Colors page) | `#FFFFFF` | `#F64C4C` | 3.47:1 | FAIL | text (docs) | `354:1298` |
| 29 | Swatch label White on Warning400 (documentation, Colors page) | `#FFFFFF` | `#FFC768` | 1.54:1 | FAIL | text (docs) | `354:1331` |
| 30 | Swatch label White on Warning (documentation, Colors page) | `#FFFFFF` | `#FFA204` | 2.01:1 | FAIL | text (docs) | `354:1339` |
| 31 | Swatch label White on Success400 (documentation, Colors page) | `#FFFFFF` | `#76ECB1` | 1.46:1 | FAIL | text (docs) | `354:1368` |
| 32 | Swatch label White on Success (documentation, Colors page) | `#FFFFFF` | `#1ADF7D` | 1.77:1 | FAIL | text (docs) | `354:1376` |
| 33 | Swatch label White on Neutrals200 (documentation, Colors page) | `#FFFFFF` | `#E4E7EC` | 1.24:1 | FAIL | text (docs) | `354:1397` |
| 34 | Swatch label White on Neutrals300 (documentation, Colors page) | `#FFFFFF` | `#CED2DA` | 1.52:1 | FAIL | text (docs) | `354:1401` |
| 35 | Swatch label White on Neutrals400 (documentation, Colors page) | `#FFFFFF` | `#97A1AF` | 2.61:1 | FAIL | text (docs) | `354:1405` |
| 36 | Checkbox/Radio default border Neutrals300 on white | `#CED2DA` | `#FFFFFF` | 1.52:1 | FAIL | UI 3:1 | `306:75098`, `306:75104`, `306:75110`, `306:75116` |
| 37 | Checkbox focused (unchecked) border Primary200 on white | `#C3BEEE` | `#FFFFFF` | 1.76:1 | FAIL | UI 3:1 | `306:75026`, `306:75032` |
| 38 | Input default border Neutrals200 on white | `#E4E7EC` | `#FFFFFF` | 1.24:1 | FAIL | UI 3:1 | `374:4362` |
| 39 | Text area default border Gray/300 on white | `#D0D5DD` | `#FFFFFF` | 1.47:1 | FAIL | UI 3:1 | `374:4397` |
| 40 | Input error border Error200 on white | `#FA9E9E` | `#FFFFFF` | 2.01:1 | FAIL | UI 3:1 | `374:4441` |
| 41 | Outlined button border Neutrals200 on white | `#E4E7EC` | `#FFFFFF` | 1.24:1 | FAIL | UI 3:1 | `354:1665`, `354:1678`, `354:1691` |
| 42 | Button focus/selected ring #D7D3F4 on white | `#D7D3F4` | `#FFFFFF` | 1.45:1 | FAIL | UI 3:1 (focus indicator) | `354:1522`, `354:1546`, `354:1570` |
| 43 | Button focus/selected ring #EBEEF5 on white | `#EBEEF5` | `#FFFFFF` | 1.16:1 | FAIL | UI 3:1 (focus indicator) | `354:1630`, `354:1674` |
| 44 | Destructive focus ring #FEE7E7 on white | `#FEE7E7` | `#FFFFFF` | 1.18:1 | FAIL | UI 3:1 | `354:1714`, `354:1728`, `354:1742` |
| 45 | Scrollbar thumb Neutrals200 on white | `#E4E7EC` | `#FFFFFF` | 1.24:1 | FAIL | UI 3:1 | `375:3014`, `375:3017`, `375:3020` |
| 46 | Toggle ring Primary100 (0.75px) | `#D7D3F4` | `#FFFFFF` | 1.45:1 | FAIL | UI 3:1 | `441:14142`, `441:14429` |
| 47 | Success/Success as mark on white | `#1ADF7D` | `#FFFFFF` | 1.77:1 | FAIL | UI 3:1 | `354:1375` |
| 48 | Warning/Warning as mark on white | `#FFA204` | `#FFFFFF` | 2.01:1 | FAIL | UI 3:1 | `354:1338` |
| 49 | Error/Error as mark on white | `#F20D0D` | `#FFFFFF` | 4.34:1 | PASS | UI 3:1 | `354:1301` |
| 50 | Check circle icon White on Primary | `#FFFFFF` | `#3725C7` | 9.33:1 | PASS | UI 3:1 | `307:76664` |
| 51 | Search icon Default stroke Primary500 on white | `#4C3BCD` | `#FFFFFF` | 7.46:1 | PASS | UI 3:1 | `2249:8081` |
| 52 | Avatar arrow icon Neutrals400 on Neutrals100 | `#97A1AF` | `#F2F4F7` | 2.37:1 | FAIL | UI 3:1 | `946:3600` |

Also on the Colors page, white labels sit on Warning500 `#FFB536`, Warning700 `#CC8203`, Success500 `#48E597` and the Orange 400-700 swatches (`354:1441` to `354:1453`), all below 4.5:1. Text pairs that pass are listed for completeness.

## 9. Open questions for the user

1. **Brand primary.** UI "Primary" is indigo `#3725C7`, but the RSSB logo uses navy `#213672` and gold `#F1AE1D`, and neither is in the palette. Which is the brand primary for the product UI? Should navy and gold become tokens?
2. **Product palettes.** Sandra's notes propose green + RSSB blue gradients (Kwivuza), navy and pink, marked "Add these Colors to the design system". Should per-product accent palettes (Kwivuza, EjoHeza, Ishema, Imisanzu) be part of this system, and as themes/modes or as extra families?
3. **"Secondary - Orange" vs Warning.** They are the same values. Drop Orange, or give it its own hues?
4. **Dark mode.** No dark values are visible. Is dark mode in scope? That decides whether the collections need a second mode now.
5. **Which "black"?** `#10161D` (current `Base/Base Black`, 97 uses) or `#0A0A0B` (`get_variable_defs` value and Title Header text)? Is the second value a mode or a stray variable? Only an editor account can confirm this.
6. **Library dependencies.** `Gray/*`, `Shadow/xs`, `Shadow/xl`, `Drop Shadow/xs`, `Background blur/sm` and the nested `_Button base` / `_Checkbox base` come from an external kit, and some show as missing ("?"). Detach and replace them with local tokens and components, or keep the library enabled?
7. **Radius for controls.** 8px (176 hard-coded uses on buttons and inputs) or 10px (`Radius/m`, used by the newest Card, Modal and Empty State)?
8. **Button Large height:** 44, 52 or 56 are all in use. I propose 48. Confirm or pick one.
9. **"Selected" on buttons.** Is it meant as the keyboard **focus** state, a toggle **pressed/selected** state, or both? This changes the state list.
10. **Tertiary vs Default button type.** Are they the same thing (ghost/text button) or two different types?
11. **Spacing naming.** Switch to numeric names (`space/8`, `space/16`) or keep t-shirt sizes (`s`, `sm`, `m`)? If t-shirt, what should `sm` mean, given it is currently 16px and larger than `s`?
12. **Drafts.** Which draft versions are authoritative when they differ from the canonical page: Sandra's Checkbox/Table/Pagination, Daniel's Card and NavBar, Eric's Accordion/Input/Search/Space, Irene's screens? Can the drafts be archived once promoted?
13. **Icon set.** Standardise on vuesax (linear + bulk) and drop Solar and the glyph icons? Is the `bulk` style needed at all?
14. **Text style coverage.** Add a 10px label style (button tags, small badges) and a 12px caption on desktop, or snap those to existing styles?
15. **Mobile styles.** Keep a separate Mobile type ramp, or make desktop/mobile a variable mode on one set of styles?
16. **Access for the next pass.** Collections, modes, scopes and aliases need `use_figma` with edit access. Can the Figma MCP be signed in with the `@rssb.rw` account (Editor on this file), or can `aristote.gahima@ist.com` get edit access? The desktop MCP daily limit also resets tomorrow.

