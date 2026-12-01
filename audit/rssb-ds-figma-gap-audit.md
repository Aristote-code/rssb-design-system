# RSSB Design System Figma file: what it has that the coded system does not

- Figma file: `Design System` (`wXMuCSXqDHWSS7UnEGMVko`). Start node `19:16`.
- Date: 2026-11-30. Read-only. Nothing in Figma was changed. No other repo file was edited.
- Read with the `figma-key` tools only. Renders: `reference/rssb-ds-figma/` (83 PNGs, scale 1).
- Compared against: `audit/audit.md` and `audit/recheck.md` (2026-11-25), `audit/briefs/*.md`, `audit/benchmarks/DECISIONS-*.md`, `tokens/tokens.json`, `tokens/PROPOSALS.md`, `DESIGN.md`, `specs/*.spec.json` and `specs/*.md` as they are today (98 specs: 97 approved, 1 draft).
- Short names used below: "old audit" = `audit/audit.md`; "recheck" = `audit/recheck.md`; D-xx = a decision id in the named `DECISIONS-*.md` file.

## The short answer

1. **Nothing in the file is new since 2026-11-25.** Same 71 pages, same top-level nodes on every page, no new component set, no new variant, no renamed node in anything read today.
2. **Almost every Figma component already has a coded counterpart.** Of 46 non-icon component definitions in the file, 42 exist in code with recorded differences, 1 is missing, 2 are Figma-only helpers and 1 was not compared.
3. **What Figma has and code lacks sits in the screens, not in the component sets.** The sign-in screens, the "we have moved" pages and Irene's dashboard and contribution screens were listed on 2026-11-25 but never read. They hold 30 items we do not have: 3 components, 15 variants or props, 4 patterns, 8 tokens or assets.

## 1. What was read

### 1.1 Node `19:16`

`19:16` is still the page **DRAFT - SANDRA**. It is a draft page, not a finished one, although two of its frames carry a "✅" in their own titles ("Colors ✅" `188:1371`, "CheckBoxes/Radio✅ Toggles ⚠️" `305:73897`) and one says "Input Fields ⚠️WIP" (`295:13840`).

It has 59 top-level nodes, the same ids in the same order as on 2026-11-25 (`audit/raw/rest/file-depth2.json`): 38 frames, 4 standalone components, 1 component set, 1 instance, 1 text, 14 sticky notes.

| How | What |
|---|---|
| Whole page at depth 5 | 1,125 nodes. 15 component sets and 252 components (247 variants + 5 standalone), every id present in the 2026-11-25 metadata. 0 renamed. Highest id prefix 1165 (the newest nodes in the old audit were `2249:*`) |
| Full data, every node | Colors `188:1365`, Buttons `188:1649`, `255:461`, `353:2125`, Input Fields `295:13834`, CheckBoxes/Radio/Toggles `305:73891`, Badges `196:197`, `353:3090`, `353:3574`, Tables `411:8113` (272 nodes, 0 new and 0 renamed against the 2026-11-25 REST data) |
| Depth 5 plus render | OTP `443:22671`, 7 Clarity Popups, 4 Modals Overlay, 10 Authentication Screens, Labels, Tasks, `525:45134` |
| Rendered | 43 PNGs. Opened and looked at: the 12 modal frames, the 10 authentication screens, the input set, the checkbox set, the 3 badge sets, table cell, table, states, illustration, nav item, row actions, pagination number, both Tasks frames. Not opened: `sandra-colors-188-1365.png`, `sandra-buttons-doc-188-1649.png`, the two button-set PNGs, `sandra-dropdown-items-295-14002.png`, `sandra-pagination-421-27238.png`, `sandra-popup-468-14863b.png` (claims about those come from the data only) |

Not read node by node today: the inside of the 12 modal frames and the 10 authentication screens below depth 5. Values quoted for them come from the depth 2 and depth 5 reads and, for the modals, from `audit/briefs/modal.md`.

Read today for the first time (the old audit and the recheck did not walk them): Colors `188:1365`, the hand-built button sheet `188:1649`, the 10 authentication screens, the two Tasks frames.

### 1.2 Every page against the 2026-11-25 audit

71 pages, the same list. 13 separators, 4 empty section headers, 31 empty named pages, 23 pages with content. Status of the 23:

| Page | Id | Read today | Status |
|---|---|---|---|
| DRAFT - SANDRA | `19:16` | complete (1.1) | unchanged |
| DRAFT - DANIEL | `68:324` | depth 5: 552 nodes, 82 sets, all ids in the old metadata; 11 frames rendered, 8 opened | unchanged as far as read |
| DRAFT - ERIC | `1343:16048` | depth 5: 695 nodes, 4 sets; 8 frames rendered, 6 opened | unchanged as far as read |
| DRAFT - IRENE | `1375:13826` | depth 5: 576 nodes; frame `2155:8820` at depth 3; 9 frames rendered, 6 opened | unchanged as far as read. The three screens in it were never read before (section 2) |
| ~ ICONS | `20:6` | full: 487 nodes, 74 sets, 151 variants; 0 new, 0 renamed | unchanged |
| ~ SHADOWS | `20:9` | full | unchanged |
| ~ BUTTONS ✅ | `20:16` | full: 655 nodes, 1 set, 51 variants + 1 standalone; 0 new, 0 renamed | unchanged |
| ~ INPUT ✅ | `20:18` | full: 369 nodes, 1 set, 10 variants; 0 new, 0 renamed | unchanged |
| ~ DROPDOWNS | `20:19` | full: 246 nodes, 2 sets, 9 variants; 0 new, 0 renamed | unchanged |
| ~ AVATARS | `20:21` | full; 24 ids checked against the old data | unchanged |
| ~ 404 PAGES | `20:28` | depth 5; 6 of 10 screens rendered and opened | unchanged at the top level (21 nodes). Inside read for the first time |
| ~ AUTHENTICATIONS | `20:29` | full; 26 ids checked; both screens rendered and opened | unchanged |
| ~ MODALS ✅ | `20:38` | full | unchanged |
| ~ CARDS ✅ | `20:43` | full | unchanged |
| ~ EMPTY STATE | `20:49` | full | unchanged |
| ~ COLORS | `19:63` | top-level ids only | unchanged at the top level; inside not read today |
| ~ TYPOGRAHY | `20:5` | top-level ids only | same |
| ~ BADGES | `20:17` | top-level ids only | same |
| 💎 ARCHIVED 💎 | `20:59` | top-level ids only | same |
| TASK DIVISION | `19:17` | top-level ids only (rendered, not opened) | same |
| GUIDELINES | `15:126` | top-level ids only (rendered, not opened) | same |
| THUMBNAIL | `0:1` | top-level ids only | same |
| MOODBOARD | `10:11` | top-level ids only | same |

Changed: 0. New: 0. Unchanged as far as read: 23 (15 read inside, 8 at the top level only).

Still true today: six pages marked ✅ are empty (`20:39` PAGINATION, `20:40` TABLES, `20:44` FORMS, `20:45` SIDE NAVIGATION BAR, `20:53` FOOTER, `20:55` PROGRESS INDICATORS).

### 1.3 Could not be read, and why

- The whole page `19:16` in one request: the Figma API call failed ("fetch failed"). Read child by child and at depth 5 instead.
- The file's last-modified date: the `figma-key` tools do not return it. "Unchanged" rests on node ids, names and counts.
- Variable names, collections and modes: the tool returns resolved values only. Variable names in this report are quoted from the old audit and the recheck.
- 75 of the 257 component sets were not counted again: Badge `354:1850` (page read at the top level only) and the 74 icon copies in DRAFT - IRENE that sit below depth 5.
- The side bar component `2156:6698` used in Irene's screens is not in this file (it is not in the 2026-11-25 metadata or the published list either). It is a remote component. Only its instance was read.

### 1.4 Counts

| | Count |
|---|---|
| Component sets in the file (old audit) | 257 |
| Seen again today | 182 (Sandra 15, Daniel 82, Eric 4, Irene 1, Icons 74, Buttons 1, Input 1, Dropdowns 2, Avatars 2) |
| Not counted again | 75 |
| Non-icon component definitions (34 sets + 12 standalone) | 46 |
| ...with a coded counterpart, different in recorded ways | 42 |
| ...identical to code | 0 |
| ...missing in code | 1 (Nav Item `297:20169`) |
| ...Figma-only helpers, not product UI | 2 (`353:2121` Title Header, `527:46029` plugin template) |
| ...not compared | 1 (Daniel's Container `263:6962`) |
| Items in Figma with no counterpart in code (section 2) | 30 |

Check: 42 + 0 + 1 + 2 + 1 = 46. 182 + 75 = 257.

The 20 definitions on `19:16` alone: 17 with a counterpart (Button `255:1944` and `353:2732`, Input `305:69979`, menu item `295:14015`, scroll bar `295:14037`, Checkbox `306:75843`, Badge `342:1701`, `353:3439`, `353:3578`, Table Cell `410:2186`, table `421:36165`, Pagination `421:27238`, page number `421:31120`, States `436:14957`, Illustration `436:14868`, dropdown menu `301:54877`, row actions `410:2133`), 1 missing, 2 helpers.

## 2. In Figma, not in code

Job sizes: **component** = a new component; **variant** = a new variant, prop or slot on a component we have; **pattern** = built from parts we have; **token** = a token or an asset.

"Old audit" column: **read** = described there; **listed** = the frame was in its page list but not read; **left out** = read and dropped on purpose (the decision is named).

| # | What | Node | What it looks like and is for | Old audit | Job |
|---|---|---|---|---|---|
| 1 | Sign-in page with a brand panel | Finished page: `2149:238`, `2149:11926`. Drafts: Sandra's 10 screens (`608:14886` … `622:15198`), Daniel `564:1625`, `564:13951`, `564:14116`, Irene `2156:7153` | A coloured panel on the start side (640 wide, `#3725C7`, "RSSB Digital") and the form on the other (800 wide, form 360). Ours is one centred card (`specs/auth-layout.md` line 3; no panel in `docs/registry/ui/auth-layout.tsx`) | listed | variant |
| 2 | A colour per product | Kwivuza and CBHI `609:15870` `#01ACAC` to `#2C1E9F`; RAMA `627:17485` `#008080` to `#2C1E9F`; Ishema `609:15997` `#1C3248` to `#2C1E9F`; MLB `609:16055` `#FF3B5E` to `#2C1E9F`; Imisanzu `613:14244` `#191970` to `#2D1BC8` and `1648:14222` `#1C099A` to `#2C1E9F`; EjoHeza `1641:13600` `#042B19`; Staff `1649:14499` `#3725C7` | A vertical gradient that says which product you are in. Sticky `631:55535`: "Add these Colors to the design system" | left out (`tokens/PROPOSALS.md` section 3, "D3") | token |
| 3 | Brand gradients on the colour sheet | `387:2793` `#3725C7` to `#2C1E9F` at 87%; `387:3026` `#877CDD` to `#2C1E9F` at 86%; `585:13625` 108° `#EBE9F9` to `#7E3AF2` | Three gradient swatches under "Gradients". Our only gradient is `gradient-stage`, composed inside Announcement (`tokens/PROPOSALS.md` section 15) | not read | token |
| 4 | Secondary purple scale | Sandra `188:1618` … `188:1646`; finished page `354:1462` … `354:1490`: `#F6F5FF #DCD7FE #AC94FA #9061F9 #7E3AF2 #6C2BD9 #5521B5 #4A1D96` | A second brand hue, used by the purple badge | left out (`tokens/PROPOSALS.md` section 3) | token |
| 5 | Sign-up steps listed on the brand panel | `613:14096`, `613:14375`, `620:14381`, `621:14515`, `622:15198` | A vertical list of steps in white on the gradient, each with a round mark (drawn with Checkbox instances). Our Stepper has no look for a dark surface and AuthLayout has no place for it | listed | variant |
| 6 | Video tutorial step with "Skip Tutorial" | `622:15198` | The last sign-up step: a video and a skip button. VideoPlayer and Button exist; no pattern joins them | listed | pattern |
| 7 | "We have moved" page per product | Desktop `1641:13600`, `1641:13728`, `1648:13950`, `1648:14222`, `1649:14499`; phone `1655:721`, `1655:851`, `1655:1042`, `1655:1113`, `1655:1184` | Full-colour page: "Twarimutse!" and "We are no longer here!", the new address, a large picture. The page is named 404 but says the site moved. ErrorPage has `kind` not-found, forbidden, server-error, maintenance (`specs/error-page.spec.json`); no "moved" | listed (said "probably illustrations") | variant |
| 8 | Address field with a copy button | `1641:13601`, `1648:13951`, `1649:14500` | A pill showing `https://kwivuza.rssb.rw` with a search icon and a copy icon. We copy values only inside DescriptionList and the success Modal | listed | variant |
| 9 | Product pictures | 9 loose 500 by 500 frames `1655:170` … `1655:454`, `1687:424`; city skyline in Eric's `2220:1044` | Rocket, doctor, portal, start-up scenes, with stock-art names ("rocket-launch-59", "doctor-40 1"). `DESIGN.md` Illustration allows only the RSSB set (19 drawings in `docs/registry/illustrations`) | listed | token (asset) |
| 10 | Card with a picture | Daniel `560:14178` (boolean `Show/Image`), Eric `2220:724`, `2220:746` | A picture on top of or beside the card text. Card has no media slot (`specs/card.spec.json`: media only as the icon of CardSelectable) | read (`audit/briefs/card.md`) | variant |
| 11 | Filled badge | Sandra `342:1690`, `342:1694`, `342:1685`, `342:1700`, `342:1682`, `342:1681` and the Medium six; finished set `354:1850` `Filled=True` | White text on the solid hue | left out (D-B1, DECISIONS-display) | variant |
| 12 | Purple badge | `342:1691`, `342:1681`, `342:1680`, `342:1683` | `#5521B5` on `#F6F5FF`, 8.55:1. A category badge that is not a status | left out (D-B1) | variant |
| 13 | Check circle | `307:76664` … `307:76732` (8 variants: 16 and 20, Default, Hover, Focused, Disabled) | A solid indigo disc with a white tick. Used as a "done" or "chosen" mark | read; not built ("not a control", `audit/briefs/README-forms.md`) | component |
| 14 | Input: trailing icon and "Validated" tick | `611:14386`, `611:14392` on `305:69979`; same props on `374:4251` | An info icon or a green tick at the end of the field. Input has `leadingIcon`, `leadingText`, `trailingText` only | left out (D-I5, D-I7, DECISIONS-forms) | variant |
| 15 | Input: avatar, payment-card mark, badge inside the field | `611:14370`, `611:14377`, `611:14393` | A 24 photo, a Mastercard mark, an "Available" badge inside the box | read; not built | variant |
| 16 | Menu item with an avatar | `295:14015` boolean `Show Avatar`; `297:20169` Nav Item (320 by 70, photo, name, email) | A person row in a list. DropdownMenuItem has `leadingIcon` and `description`, no avatar; "avatar" does not occur in `specs/select.md`, `combobox.md`, `dropdown-menu.md` | read | variant |
| 17 | Row actions as three icons | `410:2133` | View, edit and delete icons, 16 each, in every row. Ours is one labelled button and a "more" menu | left out (D-T3, DECISIONS-overlay-nav) | variant |
| 18 | Floating action button | Irene `2156:7195`, `2156:7391` (layer name "Progress_steppers") | "File a Claim" pinned to the bottom corner of the screen. No floating button in any spec | not read (named as a suspect in old audit 6.6) | component |
| 19 | Promo card in the side menu | inside the Side Bar instances `2156:7272`, `2156:7537` (the card's own node: not read) | "Want to go further?" with a button and a close mark, at the foot of the menu. Our footer is Settings, Support and the UserChip (`specs/side-navigation.md` rule 6) | not read | variant |
| 20 | Indigo top bar | Irene `2156:7220`, `2156:7520`, fill `#3725C7`, 1440 wide | Search, one button and the language on the brand colour. Ours is `bg-surface` with a `border-default` line (`docs/registry/ui/top-bar.tsx`) | not read (named as a suspect in old audit 6.6) | variant |
| 21 | Member summary banner | `2156:7241`: gradient `#1C099A` to `#4023FF`, radius 10, shadow `0 4px 0 rgba(50,25,213,0.65)` | Initials, name, "Employed", RSSB number, national ID, phone, date of birth in white on indigo. PageHeader, Avatar and DescriptionList exist; none on a gradient | not read | pattern |
| 22 | Month status strip | in `2156:7578` | "Contribution Health Last 12 months": 12 small squares, green, red or grey. Chart has bar, line, donut (`specs/chart.spec.json`) | not read | component |
| 23 | Chart with a filled area and a tooltip that has a button | `2156:7323` (layer name "Side_Menu - Officer") | A line with a soft fill under it; the tooltip shows the value, a change badge and "Click here to Report" | not read (named as a suspect in old audit 6.6) | variant |
| 24 | Modal with a status strip, and a success modal with confetti | Irene `2155:10316` ("Warning Modal"), `2155:10330` ("Succes Modal"); Sandra `455:14156`, `455:14191` | A red-tinted title band for a refusal; confetti and a green tick for success. ModalHeader has `icon`, `iconTone`, `media` (`specs/modal.md` line 50), no tinted band | Sandra's read (`audit/briefs/modal.md`); Irene's not read | variant |
| 25 | Blurred scrim | Irene `2155:8845`: `rgba(16,24,40,0.7)` and background blur 8px | The page behind a modal is darkened and blurred. Ours: `bg-scrim` `#10161d80`, no blur | not read | token |
| 26 | Mobile type ramp | 13 `Mobile/*` text styles (old audit 3.1) | Smaller headings and body for phones | left out (`tokens/PROPOSALS.md` section 4) | token |
| 27 | Three icons | Paste `946:4266`, Send `946:4356`, bare Tick `946:3876` | `specs/icon.spec.json` (158 names) has no paste, no send and only `tick-circle` and `tick-square` | read (sets) | token (asset) |
| 28 | Logo gold | `#F1AE1D` on RSSB Logo `562:16043` | The gold of the crest. `brand-navy` `#213672` is a token; the gold is not | left out (`tokens/PROPOSALS.md` section 3) | token |
| 29 | Member summary in a modal | Sandra `448:16419`, `448:15777`, `455:14191` | Photo, name, affiliate number, role, six facts with an "Eligible" badge, one button "Create Voucher". Modal, Avatar, DescriptionList and Badge exist | read (`audit/briefs/modal.md`) | pattern |
| 30 | A choice between two options in a modal | Sandra `448:17144` | "Search By": two bordered options, the chosen one with a green tick, then Cancel and Search. CardSelectable in a Modal covers it | read | pattern |

Job sizes: 3 components (13, 18, 22), 15 variants (1, 5, 7, 8, 10, 11, 12, 14, 15, 16, 17, 19, 20, 23, 24), 4 patterns (6, 21, 29, 30), 8 tokens or assets (2, 3, 4, 9, 25, 26, 27, 28). Total 30.

Eleven of the 30 were seen before and left out or not built (2, 4, 9, 11, 12, 13, 14, 15, 17, 26, 28). The other nineteen have no recorded decision: 1, 3, 5, 6, 7, 8, 10, 16, 18 to 25, 27, 29, 30.

## 3. In both, but different

Our values are from `specs/<id>.spec.json` and `tokens/tokens.json` unless another file is named.

### Button
Figma: Sandra `255:1944` and `353:2732` (48 variants each), finished `354:1501` (51).

| | Figma | Ours |
|---|---|---|
| Heights S / M / L | Sandra 36 / 40 / 44. Finished 36 / 40 / 52, 56 or 44 by type (old audit 6.3) | 36 / 40 / 48 |
| Padding x | 14 | 16 |
| Label | Bold 14/20 in `255:1944`; Medium 14/20 in most of `353:2732`, Bold in its Outlined Hover and Default and Destructive Hover variants (`353:2902`, `353:2942`) | 14/20 700 (S, M), 16/24 700 (L) |
| Types | Primary, Secondary, Tertiary, Default, Outlined, Destructive | primary, secondary, tertiary, outline, ghost, destructive, destructive-confirm, link |
| States | Default, Hover, Selected; Loading on Primary only. No Focus, no Pressed, no Disabled in Sandra's sets | default, hover, focus-visible, pressed, disabled, loading |
| "Selected" | A 3px ring: `#D7D3F4` (1.39:1 on `#FAFAFA`), `#EBEEF5` (1.16:1), `#FEE7E7` (1.18:1) | Focus ring 2px `#3725c7` with a 2px gap (`shadow-focus-ring`) |
| Destructive text | `#F20D0D`, 4.34:1 on white, 3.92:1 on its hover fill `#FCF1F1` | `text-error` = error-700 `#c20a0a`, 6.28:1 |
| Loading label | `#AFA8E9` on `#3725C7`, 4.26:1 | label kept, spinner added |

Recommendation: **keep ours** (`tokens/PROPOSALS.md` sections 7, 9, 13; old audit 8 rows 15, 19, 21).

### Badge
Figma: Sandra `342:1701`, `353:3439`, `353:3578`; finished `354:1850`.

| | Figma | Ours |
|---|---|---|
| Small text | 10/20 Medium (Sandra); 10/20 weight 600 (finished) | 14/20 500 |
| Small height | Sandra 24 (2 + 20 + 2); finished 28 (`audit/briefs/README-display-overlay.md` 6.2) | 24 |
| Medium | 14/24, height 32, radius 8 (Sandra) or 4 (finished) | 16/24 500, 32, `radius-sm` 4 |
| Warning tint | `#CC8801` on `#FFF6E6`: **2.76:1** | `text-warning` `#805102` on `#fff6e6`: 6.32:1 |
| Success tint | `#15A65E` on `#E8FCF2`: **2.95:1** | `text-success` `#0d703f` on `#e8fcf2`: 5.76:1 |
| Filled warning, success | white on `#CC8801` **2.96:1**; white on `#15A65E` **3.16:1** | none |
| Close icon | boolean `Close Icon` | a separate Tag (`specs/tag.spec.json`, `onRemove`) |

Recommendation: **keep ours** (D-B1, D-B2, DECISIONS-display). **Owner to decide:** do we need a non-status category colour (the purple badge)?

### Input and Textarea
Figma: Sandra `305:69979`, finished `374:4251`.

| | Figma | Ours |
|---|---|---|
| Height | Sandra 56 (`611:14369`); finished 44 | 36 / 40 / 48 |
| Radius | Sandra 10 (8 on Destructive `305:68644`); finished 6 | `radius-md` 8 |
| Padding | 10 / 14 | content 12 from the edge (`audit/briefs/README-forms.md` section 2) |
| Resting edge | `#E4E7EC`, **1.24:1** | `border-soft` `#ced2da`, 1.52:1, plus `shadow-control` (DECISIONS-edges E1, E3: below 3:1 by the owner's choice) |
| Hover and focus edge | `#3725C7` | `border-primary` `#3725c7` |
| Focus ring | 3px `#D7D3F4` at 67%: **1.27:1** | 2px `#3725c7`, 9.33:1 |
| Error edge | `#FA9E9E`: **2.01:1** | `border-error` `#f20d0d`, 4.34:1 |
| Typed value | `#637083` (the same grey as a placeholder) | `text-primary` `#10161d` |
| Required | "(Required)" and a red `*` | words only (D-F3) |
| Helper | 12/14 `#2F445D` below the box | hint above the box, 14/20 (D-F2) |
| Text area | 320 by 154 fixed, edge `#D0D5DD` (1.47:1) | grows with `rows`, `maxRows`, `characterLimit` |
| Props | 17 booleans; three belong to Button ("With Right Icon", "With Left Icon", "With Text") | see section 2 rows 14, 15 |

Recommendation: **keep ours** (D-F2, D-F3, D-F7, D-F9, D-I5, D-I7; DECISIONS-edges).

### Menu item, Select list, scroll bar
Figma: `295:14015`, `301:54877`, `295:14037`. Item padding 10 / 14, gap 24, name 16/24 Medium `#344054` (10.46:1), second line 14/24 `#637083`. Hover: fill `#EBE9F9`, text `#3725C7`. Disabled text `#CED2DA` (**1.52:1**). `State=Focus` looks like Default plus a tick. `Type=Highlighted`: padding 24 / 14, fill `#FCF1F1`, text `#F20D0D` (**3.92:1**), "Sign Up". Menu 320 wide, radius 10, edge `#E4E7EC`. Scroll bar 16 wide.

Ours: `menu-max-width` 320, `menu-max-height` 352; item states default, highlighted, focus-visible, disabled, checked; `variant="destructive"`; native scrollbars (D-SA1).

Recommendation: **keep ours**. Row 16 of section 2 is the open part.

### Checkbox, Radio, Toggle
Figma: `306:75843` (44 variants).

| | Figma | Ours |
|---|---|---|
| Box | 16 and 20; radius 4 and 6 (checkbox), 8 and 10 (radio) | 16 and 20 (`selection-sm-size`, `selection-md-size`); radius: not read |
| Checked | fill `#EBE9F9`, edge `#3725C7`, indigo tick | solid `bg-primary`, white tick (D-F12, D-C1) |
| Unchecked edge | `#CED2DA`, 1.52:1 | `border-soft` `#ced2da`, same value |
| Unchecked hover | the same look as checked without the tick (`306:75074`) | `border-primary` only (D-C2) |
| Focus | 3px `#D7D3F4` at 67%, 1.27:1; unchecked edge turns `#C3BEEE` (1.76:1) | 2px `#3725c7` ring |
| Disabled | fill `#F2F4F7`, edge `#E4E7EC` (1.13:1) | `bg-primary-disabled` when checked (D-C6) |
| Toggle | 32 by 16 and 40 by 20; only "Focused/Active" and "Disabled"; `Checked=Default`; label before the switch | same sizes (`switch-sm-width` 32, `switch-md-width` 40); on, off, hover, pressed, focus, disabled, loading; `labelPosition` |
| Missing in Figma | error state, indeterminate, an on/off pair for the toggle | all present |

Recommendation: **keep ours** (D-F11, D-F12, D-C1 to D-C7).

### Table, row actions, pagination
Figma: `410:2186`, `410:2133`, `421:36165`, `421:27238`, `421:31120`.

| | Figma | Ours |
|---|---|---|
| Row | 70 tall, padding 24 / 40 | 56 (`table-row-comfortable-height`) and 44 (`table-row-compact-height`) |
| Header cell | fill `#F2F4F7`, radius 16 | `bg-subtle` `#f9f9fb`, `caption-bold` |
| Hover, selected row | `#FCFBFE` (1.03:1 against white), `#F9F8FD` (1.06:1); colour only | `bg-primary-subtle` and a ticked Checkbox |
| Above the rows | three rows before the header: title, description and two buttons; a year field and a search with Filter; filter chips | one row: title 16/24 bold and count at the start, search, filters and actions at the end (`specs/table-toolbar.md` rules 2, 3) |
| Row actions | three 16 icons | section 2 row 17 |
| Phone | a 360 wide variant with name and one icon | `responsive` stack or scroll (D-T2) |
| Page number | 40 by 36, radius 8, hover `#EBE9F9` | 36 and 40 |
| Empty and error | 352 wide, a picture 172 by 128, two buttons ("Contact Support", then the main one) | EmptyState `empty`, `no-results`, `error`; help is a link, not a second button (D-E2) |

Recommendation: **keep ours** (D-T1 to D-T7, D-P1, D-E1, D-E2).

### Modal and scrim
Figma has three versions.

| | Finished `2147:20` | Sandra's 12 frames | Irene's 4 frames |
|---|---|---|---|
| Width | 440 | groups 347.5 to 643 wide, close button included | not read |
| Scrim | `rgba(15,23,28,0.5)` (`2147:19`) | `#141C24` at 40% (`443:22672`), 43% on `468:14864` | `rgba(16,24,40,0.7)` and blur 8px |
| Close | the glyph "✕" in `#97A1AF` (2.61:1), `2147:26` | a white disc outside the top corner | a small disc inside |
| Padding, gap, radius | 32, 32, 16 | not read today | not read |
| Buttons | radius 10, padding 8 / 16 | full-width primary, or Cancel and primary | not read |

Ours: widths 440 / 576 / 640 / 800, `bg-scrim` `#10161d80`, padding 32, gap 24 (D-D1), `radius-xl` 16, a ghost icon Button inside (D-D4), a bottom sheet on phones (D-D3). A notice with one "Got it" button (Sandra `443:23048`) is ruled out by D-D7.

Recommendation: **keep ours**. Rows 24 and 25 of section 2 are the open parts.

### One-time code
Figma: Sandra `443:22671`: six separate cells (62, radius 16 per `audit/briefs/otp-input.md`), "Code will expire in 5 min and 0 sec", "Didn't recieve code? Resend". Eric `2220:945` `State=OTP`.

Ours: one input drawn as cells, 48 or 40, grouped 3 + 3 (D-O1, D-O2, D-O3), `resend`, `verifying`.

Recommendation: **keep ours**.

### Sign-in layout
Section 2 row 1. Five Figma designs, none like ours. **Owner to decide:** does the sign-in page get a brand panel, and if so, one colour for all products or one per product?

### Side menu and top bar
Figma has three side menus. Daniel `563:7960`: a floating panel, Full and Folded (`audit/briefs/side-navigation.md`). Irene's Side Bar instance `2156:7272`: white, 250 wide, radius 16 on the end corners, shadow `0 0 21px rgba(21,25,49,0.03)`, under an indigo top bar. Eric `2220:1044`: a white panel with a product chip and a list of workspaces (`2220:821`, Default and Active with a tick).

Ours: a panel flush to the window, `bg-subtle`, no radius, no shadow, 272 wide (`sidenav-width`), the RSSB logo first (`specs/side-navigation.md` rules 0, 1; `specs/app-shell.md` rule 9); the product switch is `apps` on SideNavigationHeader, for officers only (rule 10).

Recommendation: **keep ours** for the side menu (decided today). **Owner to decide:** the top bar colour (section 2 row 20).

### Avatar and user chip
Figma `946:3543`: seven sizes 64, 56, 48, 40, 32, 24, 16; fallback fill `#E4E7EC`, letters `#637083`. `946:3588`: padding 10 / 13, name 24 or 20 bold. Eric `2228:1671`: name, "Sign out" and a logout button on a red tint `rgba(242,13,13,0.08)`.

Ours: six sizes (no 56, D-AV1); `bg-avatar` `#e6e7f7` and `text-avatar` `#3725c7` (`tokens/PROPOSALS.md` 12.1); UserChip 48 tall (D-AV5); Sign out is a plain menu item, last (`specs/user-chip.md` rule 3).

Recommendation: **keep ours**.

### Card, accordion, empty state
- Card `2146:314`: 360 wide, padding 24, gap 8, radius 10, edge `#E4E7EC` and Shadow - Subtle; eyebrow with a dot in `#3725C7`; Selected `2146:10898`: fill `#EBE9F9`, edge 1.5px `#3725C7`. Ours: `radius-lg` 12, edge only, no shadow (D-CA2), no dot (D-CA4), the selected card shows its radio or checkbox (D-CA7). **Keep ours.** Media: section 2 row 10.
- Accordion (Eric `2220:625`, `2220:638`): a filled indigo disc with a plus. Ours: a chevron (D-A1). **Keep ours.**
- Empty State `2148:31`: 400 wide, padding 64, a 64 disc `#EBE9F9` with the glyph "⌕", title 18/26. Ours: `empty-state-media` 64, an RSSB icon or a drawing from the set. **Keep ours.**

## 4. Foundations

| Area | Figma | Ours | Verdict |
|---|---|---|---|
| Primary | Sandra `188:1400` … `188:1424`: `#D7D3F4 #C3BEEE #AFA8E9 #877CDD #4C3BCD #3725C7 #2C1E9F`; `410:2247` `#EBE9F9` | `primary-50` to `primary-700`, same values; plus `primary-75`, `800`, `900` | Aligned. Ours adds three steps (`tokens/PROPOSALS.md` 3) |
| Extra primary tint | `188:1396` `#F9F8FD`, labelled "50" | none | Not carried (old audit 8 row 8) |
| Error | `188:1433` … `188:1461`: `#FCF1F1 #FCCFCF #FA9E9E #F98686 #F76E6E #F64C4C #F20D0D #C20A0A` | `error-50` to `error-700`, same; plus `750`, `800`, `900` | Aligned |
| Warning | `#FFF6E6 #FFECCD #FFE3B4 #FFE3B4 #FFC768 #FFB536 #FFA204 #CC8203` (200 and 300 equal) | same, except `warning-300` `#ffdd99` | Ours fixes the duplicate (`tokens/PROPOSALS.md` 3) |
| Success | `188:1507` … `188:1535`: `#E8FCF2 #D1F9E5 #BAF5D8 #A3F2CB #76ECB1 #48E597 #1ADF7D #15A65E` | `success-50` to `success-700`, same; plus `800`, `900` | Aligned |
| Neutral | Sandra: 50 drawn `#FFFFFF` (`188:1544`), `#F2F4F7 #E4E7EC #CED2DA #97A1AF #637083`, 600 and 700 both `#10161D` | `neutral-50` `#f9f9fb`, `600` `#414e62`, `700` `#2a3442`, `800` `#1a222c`, `900` `#10161d` | Ours fills the gap and removes the duplicate (`tokens/PROPOSALS.md` 3) |
| Purple | 8 steps (section 2 row 4) | none | Owner to decide |
| "Secondary - Orange" | `188:1581` … `188:1609`: the warning values again | none | Keep ours (old audit 8 row 5) |
| Gradients | 3 on the sheet, 8 on screens (section 2 rows 2, 3) | `gradient-stage` only | Owner to decide |
| Text styles | 30 local: Headings 6, Body 11, Mobile 13 (old audit 3.1) | Headings 6, Body 11, Label 2, Button 3 | Desktop ramp aligned; `highlight-medium` 18/24 against 18/120% (`tokens/PROPOSALS.md` 4); no mobile ramp |
| Fonts | DM Sans; also Montserrat on all ten moved pages (`1641:13604`, `1641:13723`), Sofia Pro (`448:16856`), Inter (`527:46030`, Irene's headings `2156:9481`), Roboto (old audit 8 row 28) | DM Sans, a system mono, a monogram face | Figma to fix |
| Spacing | 2, 4, 8, 16, 24, 32, 40, 48, 64 as variables; 6, 10, 14 by hand | the same plus `space-0` and `space-12` | Keep ours (`tokens/PROPOSALS.md` 5) |
| Radius | 4, 6, 10, 16, 999 as variables; by hand 8, 3, 2.769, 7.2 | 4, 8, 12, 16, 9999 | Keep ours (`tokens/PROPOSALS.md` 5). Sandra's own note `308:83292`: "Use Multiples of 2 for corner radius" |
| Shadows | Float `2px 2px 26px rgba(55,37,199,0.1)`, Subtle `5px 5px 30px -10px rgba(16,22,29,0.05)` (`946:4866`, `946:4867`); remote `Shadow/xs` `0 1px 2px rgba(16,24,40,0.05)` on every Sandra button and input | `shadow-float` `4px 4px 26px #3725c71a`, `shadow-subtle` `4px 4px 30px -10px #10161d0d`, `shadow-control` `0 1px 2px #10161d0d` | Offsets snapped to 4 on purpose (`tokens/PROPOSALS.md` 6). `Shadow/xs` is now covered by `shadow-control` |
| Scrim | 50%, 40%, 43%, 70% with blur (section 3) | `bg-scrim` `#10161d80` | Keep ours; blur is section 2 row 25 |
| Icons | 74 sets, 151 variants, vuesax linear and bulk (`20:6`); Solar and Phosphor in drafts | 158 names, Iconsax linear, bulk, bold; sizes 16, 20, 24 | Covered, except paste, send, bare tick (section 2 row 27) |
| Pictures | 2 drawings (`436:14868`), 9 stock scenes | 19 RSSB drawings | Owner to decide (DE2, DECISIONS-display) |
| Logos | RSSB Logo `562:16043`; a white EjoHeza mark `1641:13606`; LOGOS page `20:8` empty | the RSSB logo, `logo-height` 40, `brand-navy` | No product logos on either side as components |

Contrast of Figma pairs flagged in this report (WCAG 2.x):

| Pair | Node | Ratio | Needs |
|---|---|---|---|
| Badge warning `#CC8801` on `#FFF6E6` | `342:1697` | 2.76 | 4.5 |
| Badge success `#15A65E` on `#E8FCF2` | `342:1693` | 2.95 | 4.5 |
| Filled badge, white on `#CC8801` | `342:1685` | 2.96 | 4.5 |
| Filled badge, white on `#15A65E` | `342:1700` | 3.16 | 4.5 |
| Destructive button text `#F20D0D` on white / on `#FCF1F1` | `257:2447`, `257:2451` | 4.34 / 3.92 | 4.5 |
| Loading label `#AFA8E9` on `#3725C7` | `257:2028` | 4.26 | 4.5 |
| Currency "RWF" `#8A8FB8` on white, 12px | `611:14378` | 3.13 | 4.5 |
| Disabled menu text `#CED2DA` on white | `297:17315` | 1.52 | exempt (disabled) but unreadable |
| Title subtitle `#97A1AF` on `#F9F9FB` | `353:3074` | 2.49 | 4.5 |
| Modal close "✕" `#97A1AF` on white | `2147:26` | 2.61 | 3 |
| White text on the top of the Kwivuza panel `#01ACAC` | `609:15870`, `1648:13950` | 2.80 | 4.5 |
| White text on the top of the MLB panel `#FF3B5E` | `609:16055` | 3.48 | 4.5 |
| Swatch labels in white on `#C3BEEE`, `#E4E7EC`, `#CED2DA` | `188:1406`, `188:1554`, `188:1558` | 1.76, 1.24, 1.52 | 4.5 |
| Input edge `#E4E7EC` on white | `611:14369` | 1.24 | 3 |
| Text area edge `#D0D5DD` on white | `305:71636` | 1.47 | 3 |
| Error edge `#FA9E9E` on white | `305:68644` | 2.01 | 3 |
| Checkbox edge `#CED2DA` on white | `307:76816` | 1.52 | 3 |
| Toggle track `#EBE9F9` on white | `440:34794` | 1.20 | 3 |
| Focus ring `#D7D3F4` at 67% on white | `305:68519`, `307:76820` | 1.27 | 3 |
| "Selected" rings `#D7D3F4`, `#EBEEF5`, `#FEE7E7` | `255:1700`, `257:2370`, `257:2454` | 1.39, 1.16, 1.18 | 3 |
| Row hover `#FCFBFE`, selected `#F9F8FD` against white | `410:2187`, `417:5113` | 1.03, 1.06 | 3 |

## 5. Problems inside the Figma file

The old audit lists 40 (its section 8). They all still stand; nothing was fixed. The ones below are new or sharper after reading `19:16` and the screens.

### 5.1 The same thing designed several times, and the copies disagree

| What | Copies | How they disagree |
|---|---|---|
| Sign-in | Finished `2149:238`; Sandra `608:14886` and 9 more; Daniel `564:1625`; Irene `2156:7153`; Eric `2220:1044` | Five layouts: a flat indigo panel 640 wide; a gradient panel 488 or 504 wide, inset 16 with radius 8 or flush; a picture card with a three-step bar; a full gradient page with a white card; a workspace list beside a centred form. Sandra's own ten differ: `608:14886` and `613:14096` have a flush panel, the other eight an inset one |
| Button | `354:1501`, `255:1944`, `353:2732`, hand-built sheet `188:1649` | Large is 44 in Sandra's sets, 52 or 56 or 44 in the finished one. Labels are Bold in `255:1944`, Medium in 40 variants of `353:2732` and Bold in the other eight (five Outlined, three Destructive Hover). The published library carries Sandra's drafts, not the finished set (recheck C1) |
| Badge | `354:1850`, `342:1701`, `353:3439`, `353:3578` | Small start padding: 16 on one variant and 6 on two (`342:1688`, `342:1698`, `342:1697`); 16 on three (`353:3440`, `353:3444`, `353:3448`); 6 on three (`353:3579`, `353:3583`, `353:3587`). Medium padding 4 / 8 in two sets, 4 / 16 in `353:3494`. One label uses another text style (`353:3478`, Mobile Footnote 10/12). Medium radius 8 against 4 in the finished set |
| Input | `374:4251`, `305:69979`, Eric `2220:945` | Height 44, 56, 44. Radius 6, 10, 10 |
| Side menu | Daniel `563:7960`, Irene `2156:6698` (remote), Eric `2220:1044` | Floating, rounded on one side, flat |
| Modal | `2147:20`, Sandra's 12, Irene's 4 | Three scrims, three close buttons (section 3) |
| Avatar | `946:3543`, `423:14613`, remote `202:11299` | The finished chip `946:3588` uses Daniel's draft avatar; the finished Input uses the remote one (recheck C8) |
| Icons | `20:6`, Daniel's copy, Irene's copy | Three copies of 74 sets (old audit 8 row 32) |
| Colour sheet | Finished `354:1230`, Sandra `188:1365` | Sandra's is titled "Colors ✅" and has more wrong labels (5.3) |

### 5.2 Accessibility

- **Text under 4.5:1.** Eleven pairs in the table in section 4. The worst that reach a member: status badges at 2.76 and 2.95, white text at 2.80 at the top of the Kwivuza sign-in panel.
- **Control edges, fills and focus rings under 3:1.** Eight rows in the same table (1.03 to 2.01), and the modal close glyph at 2.61.
- **No focus state.** Button has "Selected" in place of focus, and its ring is 1.16 to 1.39:1. Sandra's Button sets have no Disabled and no Pressed. Table Cell `410:2186` has Default, Hover, Selected only. Page number `421:31120` has no current-page state.
- **Targets under 24 by 24.** Badge close button: 12 by 12 (`265:1022`: a 7.5 icon in 2.25 padding) and 16 by 16 (`342:1573`: a 10 icon in 3 padding). Small toggle 32 by 16 (`440:34794`). Small checkbox and radio 16 by 16 when the label is hidden (`Show Label` is off by default).
- **Colour-only status.** Row hover and selection (1.03 and 1.06 against white, no other cue). The month status strip in `2156:7578` (green, red, grey squares, no words in the render). The "Online" dot in `202:11223`.
- **A step list drawn with checkboxes.** The sign-up steps in `613:14096` and four more screens are Checkbox instances, so they would read as form controls.
- **Notices with one "Got it" button** (`443:23048`) and a floating close button outside the dialog box (all 12 Sandra modals).

### 5.3 Wrong labels, names, copy and fonts

- **Swatch labels that do not match the fill** on Sandra's sheet: `188:1396` fill `#F9F8FD`, label "#EBE9F9"; `188:1416` `#4C3BCD`, "#5F51D2"; `188:1433` `#FCF1F1`, "#FEE7E7"; `188:1445` `#F98686`, "#2970FF"; `188:1449` `#F76E6E`, "#F98686"; warning 100 to 700 (`188:1476` "#FFEECC", `188:1480` "#FFE5B3", `188:1484` "#FFDD99", `188:1488` "#FFCC67", `188:1492` "#FFBB34", `188:1496` "#FFAA01", `188:1500` "#CC8800"); `188:1544` `#FFFFFF`, "#F9FAFB"; `188:1568` `#10161D`, "#141C24"; both "50" swatches of Orange and Purple say "#CCEAFF" (`188:1583`, `188:1620`). Two swatches are named Primary 50 (`188:1395`, `410:2246`). All three gradients are labelled "600 #3725C7". The Orange and Purple rows carry the description of an Info palette.
- **Wrong copy on product screens.** The MLB, Imisanzu and Ishema sign-in panels say "Welcome to the RSSB Kwivuza platform" (`609:16054`, `613:14243`, `609:15996`). The code-by-phone sign-in still says "Forgot your password? Click here". Price fields hold "olivia@untitledui.com" (`457:17401`).
- **Typos.** "Didn't recieve code?" (`443:22671`), "Succes Modal" (`2155:10500`), `Type=Succes` (`342:1700`, `342:1696` and both copies), `State=Disbaled` (`306:74860` and seven more in `_Checkbox base`), "Autentication 01" (`564:1625`), "Design/System/Checbox" (`1428:14178`), page "~ TYPOGRAHY" (`20:5`).
- **Names that say nothing or the wrong thing.** "Component 4" (the Input), "Component 5" (the table), "Property 3" (badge size), "Breakpoint3" (`422:13690`, the empty table). In Irene's screens: "Progress_steppers" is a floating button, "Side_Menu - Officer" is a chart, "User below 60 years with less than 15 years of contribution" names four different cards (`2156:7273`, `2156:7538`, `2156:7578`), and an "Authentication" frame sits off the canvas at x 1496 in all three screens. Radio small has `State=Focused/Active` where Default belongs (`306:75008`). Every sheet header says "Albers system".
- **Stray fonts.** Montserrat on all ten moved pages; Sofia Pro, Inter, Roboto elsewhere (section 4).
- **The six ✅ pages are empty** and the finished components depend on drafts and on a remote library (recheck C1, C8, C9). Irene's side bar is remote too.

## 6. Recommended order of work

1. **Decide the sign-in page** (brand panel or centred card; one colour or one per product). It settles rows 1, 2, 3, 5 and 6 of section 2 and five conflicting Figma designs.
2. **Decide product colours and the purple** as a token question (rows 2, 4, 12). Today they are left out by an old default, not by a decision the owner made on these screens.
3. **Read Irene's three screens with the product team** (`2156:7153`, `2156:7201`, `2156:7477`): they are the only whole-product direction in the file and hold rows 18 to 25. Accept or reject each.
4. **Add Card media** (row 10). Two designers drew it; it is a small slot.
5. **Add an avatar to menu and list items** (row 16), for people pickers.
6. **Add the "moved" kind to ErrorPage** with a copy-address field (rows 7, 8), if any product is moving address; choose RSSB drawings over the stock scenes (row 9).
7. **Add the three icons** (row 27): paste, send, tick.
8. **Decide the status strip and the chart area fill** (rows 22, 23) with whoever owns the contribution dashboard.
9. **Send the Figma team the fix list:** badge and field contrast, a real focus state, one Button and one Badge, the wrong labels and copy in 5.3, DM Sans everywhere. Our tokens already hold the corrected values.
10. **Empty the ✅ pages of doubt:** either move the chosen components onto PAGINATION, TABLES, FORMS, SIDE NAVIGATION BAR, FOOTER and PROGRESS INDICATORS, or remove the ticks, so the next audit can tell finished from draft.
