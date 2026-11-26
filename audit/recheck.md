# RSSB Design System: second pass (REST recheck + alignment and construction)

- File: `Design System` (`wXMuCSXqDHWSS7UnEGMVko`). REST reports `lastModified` 2026-11-23T13:59:04Z, version `2425061384818654734`.
- Date of this pass: 2026-11-25. Read-only. Nothing in Figma was changed. `audit.md` was not edited.
- Method: Figma REST API only, GET only, 12 requests to `api.figma.com` (all 200, no 429) plus 16 downloads of the rendered PNGs from the image CDN links the images endpoint returned (no token sent there). Log without credentials: `raw/rest/requests.log`.
- Raw responses: `raw/rest/` (`file-depth2.json`, `nodes-components-a.json` = BUTTONS, BADGES, INPUT, DROPDOWNS, AVATARS pages; `nodes-components-b.json` = MODALS, CARDS, EMPTY STATE, SHADOWS, AUTHENTICATIONS; `nodes-foundations-colors-type.json`; `nodes-icons.json`; `nodes-sandra-dupes.json`; `nodes-local-styles.json`; `file-styles-published.json`, `file-component-sets-published.json`, `file-components-published.json`; `images-*.json`).
- Renders: `shots-2/` (component sets at 2x, documentation frames at 0.5x).
- Coordinates below are in px, relative to the variant (or component) top-left unless stated. "L/R/T/B" are the space left, right, top and bottom of a child inside its parent.

Not fetched in this pass (so not re-measured): the DRAFT - DANIEL, DRAFT - ERIC and DRAFT - IRENE pages, the 404 pages, MOODBOARD and the rest of DRAFT - SANDRA (only the 9 nodes named in the spec were fetched).

---

## Part 1. Corrections to audit.md

### 1.1 Decision-changing corrections (read these first)

| # | audit.md said | REST shows | Why it matters |
|---|---|---|---|
| C1 | §6.3 treats Button `354:1501` and Base Avatar `946:3543` as the canonical, usable components | Neither is in the **published** library. `GET /component_sets` lists 249 published sets; on the canonical pages only Badge `354:1850`, Input `374:4251`, Dropdown item `375:2961` and Full_length_Avatar `946:3588` are published, plus the standalone Button wrapper `815:17556`, Modal, the three Cards and Empty State. The only published **Button sets** are Sandra's drafts `255:1944` and `353:2732`. `_Scroll bar` `375:3011` is unpublished by design (leading `_`). | Anyone consuming the library today gets the draft Buttons, not the ✅ Button. Fix before any code mapping. |
| C2 | §6.1: Base Avatar `946:3543` has a duplicate variant name | Confirmed (`946:3578` and `946:3580` both `Type=Images, Size=Medium`) and REST returns **no `componentPropertyDefinitions`** for this set, i.e. the set is in an error state. That is the likely reason it is not published. | Deleting or renaming one duplicate is a prerequisite for publishing avatars. |
| C3 | §0, §8 #1, Q5: `Base/Base Black` has two values, possibly a second mode | They are **two different variables**, not two modes: `VariableID:90:3459` = `#10161D` (306 bindings on the fetched pages) and `VariableID:339:6765` = `#0A0A0B` (13 bindings, all on the Title Header text). A third local variable `VariableID:90:3660` also resolves to `#10161D` (audit's `Neutrals/Neutrals700`). No node in the file sets `explicitVariableModes`. | Q5 is answered: delete or alias `339:6765`; there is no hidden mode to preserve. |
| C4 | §2.1 rows 53-63 list `Gray/100…900`, `White`, `white`, `Neutral Gray/600`, `Neutral Gray/900`, `Indigo`, `Text/Body` as colour variables ("variable or library paint style, not distinguishable") | All of them are **remote paint styles** (`styleType: FILL`, `remote: true`), not variables: `Gray/100` `114:524`, `Gray/300` `114:1973`, `Gray/500` `114:253`, `Gray/600` `114:257`, `Gray/700` `114:255`, `Gray/900` `114:250`, `White` `73:9` (and `181:428`), `white` `188:1362`, `Neutral Gray/900` `181:429`, `Neutral Gray/600` `181:430`, `Indigo` `429:14597`, `Text/Body` `429:14599`. `white` is a style whose paint is also bound to a remote variable (`…/822:388`). | The colour variable count drops from 65 names to 50 local colour variables seen (plus 3 draft-only names not re-checked). Replacing these is "swap style for variable", not "merge variables". |
| C5 | §2.2: `Radius System/rounded-full` and `height/h-8` are local number variables | Both are **remote (library) variables**: `rounded-full` = `VariableID:dc9adea0…/640:319` (9999, 72 bindings, every Icon/Letter avatar), `h-8` = `VariableID:b43d6188…/50533:2278` (32, the max height of all 24 canonical Badges). | The canonical Badge and Avatar depend on an external library. Localise them. |
| C6 | §5 and §8 #11: "10px / 6px: no variable has this value" | True for the canonical Input (padding 10/14 and gap 6 are hard-coded there), but there **are** three further local number variables nobody listed: `VariableID:339:7083` = 2, `VariableID:339:7101` = 10, `VariableID:339:7095` = 6. They are bound on Sandra's Badges (`342:1701`, `353:3439`, `353:3578`) and on the Badge and Title Header instances nested in canonical pages (e.g. `374:4275` padding R 10, gap 6). Names unreadable. | Two "2" variables and hidden 10/6 variables exist; include them in the token clean-up. |
| C7 | §6.3, §8 #16: "each variant wraps a nested `_Button base` instance whose main component was not found (remote or deleted)" | `_Button base` is a plain **FRAME**, not an instance. Nothing is missing. The variants built without it are **8**, not 6: Outlined `354:1669` (S Hover), `354:1678` (M Default), `354:1682` (M Hover), `354:1691` (L Default), `354:1695` (L Hover), Destructive `354:1709`, `354:1723`, `354:1737` (all Hover). | Open question 6 no longer applies to the button base. The rebuild is still needed (see Part 2, B2). |
| C8 | §6.3: canonical components are self-contained | Canonical components **nest draft or remote components**: Input `374:4251` contains Sandra's Badge (`342:1688`, from set `342:1701`), Checkbox (`306:75002` from `306:75843`), dropdown item (`295:14016` from `295:14015`), `_Scroll bar` (`295:14044` from `295:14037`), `Input dropdown menu` `301:54877`, plus avatar/indicator components `202:11306`, `202:11223` and icon sets `263:8124`, `263:8067`, `263:8250` that are not the canonical ICONS sets; Full_length_Avatar `946:3588` nests DANIEL's `Base Avatar` (`423:14642`, `423:14648` from set `423:14613`), not canonical `946:3543`. Remote: `arrow-right` `188:1358` (in all 51 Buttons), `x` `196:188` (all 24 Badges), `_Checkbox base`, `Payment method icon`, `chevron-down`, `check`. | Archiving the drafts (§8 #32) would break the ✅ Input and the avatar. Re-point nested instances to canonical masters first. |
| C9 | §1: newest pages (`2146:*`–`2149:*`) are local work | The Title Header instances on MODALS `2147:14`, CARDS `2146:309`, EMPTY STATE `2148:26` and AUTHENTICATIONS `2149:233`, and the 5 inputs on the Login/Sign Up screens, point to **remote** components that carry this file's own keys (Title Header key `d7c8de9f3f…` = local `353:2121`). They were pasted from another file and reference the published library copy, and they bind 21 remote variables (`…/265:*`, `…/518:*`, `…/353:*`, `…/417:3`) whose values mirror local ones. | Those screens will not update from local edits until they are relinked. |
| C10 | §3.1 `Body/Highlight Medium` "family/weight not readable, line height 18/120, no node uses it" | DM Sans **Medium 500**, 18px, line height **120 % (21.6px, unit FONT_SIZE_%)**, letter spacing 0. It **is** used: 7 text nodes on the BUTTONS documentation frame (`814:14048`, `814:14258`, `814:14542`…). It is the only local text style with a % line height. | Settles §8 #27: convert to 22px (or 24px) like the others. |

### 1.2 Other confirmations and corrections, section by section

**§0 / Totals**
- Pages: 71 confirmed. Top-level contents differ from §1 in these rows (REST `depth=2`): THUMBNAIL `0:1` has frame `Thumbnail` `4:24` 1920x1360 (audit: empty); GUIDELINES `15:126` has 4 frames (`15:127` `Fonts`, `15:130`, `15:133`, `15:159`) (audit: empty); BUTTONS has 7 top-level nodes including 3 screenshot rectangles `814:1631`, `814:1634`, `814:1637`; BADGES also has an empty text `991:11175` (width 0); INPUT lists `813:15208` `Dimensions v1.3.2` and `813:15367` `Plugin Generated: Annotation`; MODALS, CARDS, EMPTY STATE and AUTHENTICATIONS each also have a Title Header instance (`2147:14`, `2146:309`, `2148:26`, `2149:233`).
- Text styles 30, effect styles 2, local colour styles 0, local grid styles 0: confirmed. The file also references a remote GRID style `Testing` `1655:720`.
- Remote styles in use: audit listed 4 effect styles. Add 19 remote FILL style ids (18 names): the 13 ids in C4, plus `$colour-blue-primary` `813:14857`, `$colour-red-bright` `813:14872`, `$colour-background-panel` `813:14873` (all inside the `Dimensions` annotation plugin group on INPUT), `Grey to White/Dark Grey 1` `443:14617` (Sandra's Input `305:69979`), `primary/yellow` `4:6`, `Green 60` `448:16855`. Use counts on the fetched pages: `Drop Shadow/xs` 254, `Gray/700` 173, `Shadow/xs` 162, `White` 156 + 106, `Gray/100` 96 strokes, `Gray/900` 96, `white` 90.
- Variables: audit counted 82 names. REST on the fetched pages: **67 local variable ids** (50 colour, 17 number) and **27 remote variable ids** (12 colour, 15 number). Not re-checked because their only read-on nodes are on unfetched draft pages: `Primary/Primary00`, `Primary/Primary10`, `Neutrals/Base Black` (`#141C24`), `Spacing/base`, `Gray/200` (a style if it follows the other `Gray/*`).

**§2 Variables: id → name map.** Names are not returned by REST. Each name below is matched by (a) the audit's "Read on" node, fetched again and carrying that variable id, and (b) the same resolved value. "value only" means the read-on node was not fetched and the match rests on value plus usage. Counts are bindings on the fetched pages (components and their documentation frames).

| Variable id | Resolved | Audit name | Match | Bindings | Fields |
|---|---|---|---|---|---|
| `90:3465` | `#3725C7` | Primary/Primary | node `374:4430` | 1252 | stroke 687, fill 565 |
| `90:3654` | `#637083` | Neutrals/Neutrals500 | `374:4437` | 1190 | fill |
| `90:3453` | `#FFFFFF` | Base/Base White | `374:4433`, `374:4362` | 603 | fill 389, stroke 214 |
| `90:3459` | `#10161D` | Base/Base Black | `946:3598` | 306 | fill 265, stroke 41 |
| `90:3636` | `#E4E7EC` | Neutrals/Neutrals200 | `374:4362`, `375:2994` | 252 | stroke 138, fill 114 |
| `257:52202` | `#EBE9F9` | Primary/Primary50 | `375:2970` | 238 | fill |
| `90:3516` | `#877CDD` | Primary/Primary400 | `354:1256`, `946:3146` | 233 | fill, stroke |
| `257:52204` | `#48E597` | Success/Success500 | `354:1371` | 215 | fill (online dots) |
| `257:52205` | `#15A65E` | Success/Success700 | `354:1379` | 122 | fill |
| `90:3504` | `#C3BEEE` | Primary/Primary200 | `946:3649`, `2249:8081` | 103 | stroke |
| `90:3489` | `#F20D0D` | Error/Error | `374:4440`, `374:4429` | 69 | fill |
| `90:3498` | `#D7D3F4` | Primary/Primary100 | `354:1244` | 55 | stroke |
| `90:3630` | `#F2F4F7` | Neutrals/Neutrals100 | `946:3595`, `946:3589` | 52 | fill |
| `90:3648` | `#97A1AF` | Neutrals/Neutrals400 | value + Title Header subtitle | 44 | fill, stroke |
| `90:3624` | `#F9F9FB` | Neutrals/Neutrals50 | `374:4408`, `946:3128` | 43 | fill |
| `90:3642` | `#CED2DA` | Neutrals/Neutrals300 | `375:2992`, `354:1400` | 30 | stroke |
| `90:3522` | `#4C3BCD` | Primary/Primary500 | `375:2977`, `375:2985` | 25 | fill, stroke |
| `90:3741` | `#FCCFCF` | Error/Error100 | `354:1281` | 25 | fill, stroke |
| `339:6765` | `#0A0A0B` | "Base/Base Black" (second variable) | Title Header text `I354:1231;353:2119` | 13 | fill |
| `90:3510` | `#AFA8E9` | Primary/Primary300 | `354:1252` | 13 | fill |
| `90:3660` | `#10161D` | Neutrals/Neutrals700 | `354:1416` | 13 | fill, stroke |
| `90:3747` | `#FA9E9E` | Error/Error200 | `374:4441`, `354:1285` | 9 | stroke |
| `90:3483` | `#FFA204` | Warning/Warning | `354:1338` | 5 | |
| `90:3726` | `#FFECCD` | Warning/Warning100 | `354:1318`, `354:1859` | 4 | |
| `90:3705` | `#BAF5D8` | Success/Success200 | `354:1359`, `354:1863` | 4 | |
| `90:3699` | `#D1F9E5` | Success/Success100 | `354:1355` | 3 | |
| `257:52206` | `#E8FCF2` | Success/Success50 | `354:1351` | 3 | |
| `257:52215` | `#FCF1F1` | Error/Error50 | `375:3003`, `354:1277` | 3 | |
| `90:3597` / `90:3471` | `#4A1D96` / `#5521B5` | Secondary700 / Secondary | `354:1490` / `354:1486` | 2 / 2 | |
| `257:52210` | `#FFB536` | Warning/Warning500 | `354:1334` | 2 | |
| `90:3534` | `#2C1E9F` | Primary/Primary700 | `354:1268` | 1 | (button hover uses hex instead) |
| `90:3753`, `257:52212`, `257:52213`, `257:52214` | `#F98686`, `#F76E6E`, `#F64C4C`, `#C20A0A` | Error300, 400, 500, 700 | `354:1289`, `354:1293`, `354:1297`, `354:1305` | 1 each | swatches only |
| `90:3720`, `90:3732`, `257:52207`, `257:52208`, `257:52211` | `#FFF6E6`, `#FFE3B4`, `#FFE3B4`, `#FFC768`, `#CC8203` | Warning50, 200, **300**, 400, 700 | `354:1314`, `354:1322`, `354:1326`, `354:1330`, `354:1342` | 1 each | 200 and 300 are two ids with the same value (§8 #3 confirmed) |
| `90:3711`, `257:52203`, `90:3477` | `#A3F2CB`, `#76ECB1`, `#1ADF7D` | Success300, 400, Success | `354:1363`, `354:1367`, `354:1375` | 1 each | swatches only |
| `257:52216`, `90:3561`, `90:3567`, `90:3573`, `90:3579`, `90:3585` | `#F6F5FF` … `#6C2BD9` | Secondary50 … 500 | `354:1462` … `354:1482` | 1 each | swatches only |
| `90:3783` | 4 | Spacing/xs | `2146:315`, `354:1851` | 1617 | **radius 1424**, padding |
| `90:3789` | 8 | Spacing/s | `2146:314` | 623 | radius 220, padding |
| `90:3795` | 16 | Spacing/sm | `354:1503` | 606 | padding, radius 96 |
| `90:3777` | 2 | Spacing/xxs | `375:2965` | 414 | gap 151, padding |
| `339:7083` | 2 | unnamed (not in audit) | — | 110 | padding, gap (Sandra badges, Title Header) |
| `90:3860` | 10 | Radius/m | `2146:314` | 384 | radius |
| `90:3801` | 24 | Spacing/m | `2146:314` | 221 | gap 159, padding |
| `90:3854` | 6 | Radius/sm | `374:4362` | 172 | radius |
| `339:7101` | 10 | unnamed (not in audit) | — | 103 | padding R/L (badges) |
| `339:7095` | 6 | unnamed (not in audit) | — | 80 | gap (badges) |
| `90:3807` | 32 | Spacing/ml | `2147:20` | 74 | padding, gap |
| `339:7154` | 4 | Radius/s | `354:1859` | 40 | radius |
| `90:3866` | 16 | Radius/ml | `2147:20` | 28 | radius |
| `90:3884` | 999 | Radius/Round | `2148:32` | 28 | radius |
| `90:3813` | 40 | Spacing/l | value only | 25 | padding (doc frames) |
| `353:3572` | 64 | Spacing/xxl | `2148:31`, `354:1233` | 18 | padding |
| `90:3819` | 48 | Spacing/xl | value only | 12 | padding (doc frames) |
| remote `…/640:319` | 9999 | Radius System/rounded-full | `946:3544` | 72 | radius |
| remote `…/50533:2278` | 32 | height/h-8 | `354:1851` | 240 | max height |
| remote `…/822:388` | `#FFFFFF` | (paint of style `white`) | `I631:45900;725:18263` | 90 | Button arrow vectors |
| remote `…/50533:2146`, `…/50533:2260`, `…/50533:2242` | 8, 8, 4 | unnamed | `342:1680` | 3, 4, 6 | Sandra's badge |
| remote `…/265:*`, `…/518:*`, `…/353:*`, `…/417:3` (21 ids) | mirror local values | copies of local variables | AUTHENTICATIONS and pasted Title Headers | 4–200 each | see C9 |

**§3 Styles: full list with keys** (all local styles have empty descriptions; values from the style nodes themselves, `GET /nodes?ids=<style id>`).

| Style id | Name | Key | Family / weight | Size / line height | Letter sp. | Published `updated_at` |
|---|---|---|---|---|---|---|
| `339:7239` | Headings/Display 1 | `89bdb2d49d05e19938989d8505745b79d49f5230` | DM Sans 700 | 144 / 160px | 0 | 2025-11-11 |
| `339:7253` | Headings/Display 2 | `ac1d5b46cc9796b5490ff65dfac99a5c7463662c` | DM Sans 700 | 96 / 100px | 0 | 2025-11-13 |
| `339:7267` | Headings/Heading 1 | `0da8441cdc21f25fa8ed67095ca7f2864c27e6a5` | DM Sans 700 | 60 / 70px | 0 | 2025-11-04 |
| `339:7281` | Headings/Heading 2 | `9ee21cae8b41e585a1fbc08857b2790dbf6d7388` | DM Sans 700 | 48 / 60px | 0 | 2025-11-04 |
| `339:7295` | Headings/Heading 3 | `cbf59a1af351c64dd359ff84e8407ac23973fe5c` | DM Sans 700 | 40 / 48px | 0 | 2025-11-04 |
| `560:14319` | Headings/Heading 4 | `9f24d1e28be46d76735a6392e06e830a8dc9954b` | DM Sans 700 | 32 / 38px | 0 | 2025-11-06 |
| `339:7312` | Body/Hero Bold | `ed9a7e7fb557ebdfa18cd56af60b789ff8939d2b` | DM Sans 700 | 28 / 36px | 0 | 2025-11-04 |
| `339:7326` | Body/Hero Standard | `58e912d58e79722f8bcf6d7ab4b3e70421c99d14` | DM Sans 400 | 28 / 36px | 0 | 2025-11-06 |
| `339:7340` | Body/Feature Bold | `0f15b5ddaf786be3249afcc9cd4a6d9a0880249b` | DM Sans 700 | 24 / 32px | 0 | 2025-11-04 |
| `339:7354` | Body/Feature Standard | `d114314fc4cb98e7780fa0f6b7421d6f36796e7b` | DM Sans 400 | 24 / 32px | 0 | 2025-11-04 |
| `339:7368` | Body/Highlight Medium | `a092bede7ad86731f619bbe13e4871057723b1be` | DM Sans **500** | 18 / **120 % (21.6px)** | 0 | 2025-11-04 |
| `339:7382` | Body/Content Bold | `543c0a5e3fe8703e469da38ec59ab4835b112890` | DM Sans 700 | 16 / 24px | 0 | 2025-11-06 |
| `339:7396` | Body/Content Accent | `31aa985cb645b0df3b1789c0efd0b2fa2ef167e4` | DM Sans 500 | 16 / 24px | 0 | 2025-11-06 |
| `339:7410` | Body/Content Regular | `b639dde5659eaac9726f9b391aefa04496b1622f` | DM Sans 400 | 16 / 24px | 0 | 2025-11-06 |
| `339:7424` | Body/Caption Bold | `fcf36ac57023549fb2dfb3ad7ec3d6d2f00dd6b6` | DM Sans 700 | 14 / 20px | 0 | 2025-11-06 |
| `339:7438` | Body/Caption Medium | `f31ca034273761c8d4314af2b42de22d2eba4ab6` | DM Sans 500 | 14 / 20px | 0 | 2025-11-06 |
| `339:7452` | Body/Caption Regular | `d4c5076565bf3f422e2f083e84fb46ae0713364b` | DM Sans 400 | 14 / 20px | 0 | 2025-11-06 |
| `339:7471` | Mobile/Headings/Display 1 | `ef7ff411ac20020a535eed6a758761827b20c400` | DM Sans 700 | 44 / 50px | 0 | 2025-11-06 |
| `339:7485` | Mobile/Headings/Heading 2_Hero | `1ab54ca298299771ede5083daa38b6a29fdf52bc` | DM Sans 700 | 40 / 45px | 0 | 2025-11-06 |
| `339:7499` | Mobile/Headings/Heading 3 | `0edef2ead0b975ea7b9df39227636b6a48a62b07` | DM Sans 700 | 28 / 32px | 0 | 2025-11-12 |
| `339:7513` | Mobile/Headings/Heading 4 | `1474e12b914e70a34a0e0392dacd4d05f7abaefe` | DM Sans 700 | 20 / 24px | 0 | 2025-11-12 |
| `339:7530` | Mobile/Body/Feature Bold | `16fb2ca92c929ef27fa46b17e170e3ce1a0841b3` | DM Sans 700 | 18 / **20.52px** | 0 | 2025-11-06 |
| `339:7544` | Mobile/Body/Feature Medium | `533448efa1a15dc8335954f612e0ec82c531b427` | DM Sans 500 | 18 / 20.5px | 0 | 2025-11-11 |
| `339:7558` | Mobile/Body/Feature Standard | `493feabe3dc8de3a46ee859190a0b730b1805253` | DM Sans 400 | 18 / 20.5px | 0 | 2025-11-12 |
| `339:7572` | Mobile/Body/Highlight Bold | `94f377b431c166b44c7d0e49288ca6fc47b13973` | DM Sans 700 | 16 / 18px | 0 | 2025-11-17 |
| `339:7586` | Mobile/Body/Highlight Standard | `c3dc4cffdaadc2fb42d49c0c3d9a7312ca168d02` | DM Sans 400 | 16 / 18px | 0 | 2025-11-06 |
| `339:7600` | Mobile/Body/Content Bold | `c293e4200f0399936d48b7346646b27dd481d7b5` | DM Sans 700 | 14 / 16px | 0 | 2025-11-06 |
| `339:7614` | Mobile/Body/Content Regular | `a21f7c57bf00d647dc4d771a3bd9181f61ec88b4` | DM Sans 400 | 14 / **15.96px** | 0 | 2025-11-06 |
| `339:7628` | Mobile/Body/Caption Regular | `304d799711846c376fcf9f1c86bd341be42e00a6` | DM Sans 400 | 12 / 14px | 0 | 2025-11-11 |
| `339:7642` | Mobile/Body/Footnote Regular | `66e5e1c971c905a22e27b124c953104b7ded95c5` | DM Sans 400 | 10 / 12px | 0 | 2024-09-03 |
| `90:4664` | Shadows/Shadow - Float (EFFECT) | `723ff836c76c01c40794b4e07441a4ab4db9cbe6` | drop shadow x2 y2 blur 26, `#3725C7` 10 % (no spread) | | | 2025-11-06 |
| `90:4667` | Shadows/Shadow - Subtle (EFFECT) | `aaaa059f76e5f245c3169fd3ad3c702cd493df06` | drop shadow x5 y5 blur 30 spread -10, `#10161D` 5 % | | | 2025-11-06 |

All 30 text styles and both effect styles are published (32 published styles). §3.1 values confirmed, including 20.52px and 15.96px. Headings/Heading 4 has a different id range (`560:14319`) from the other 29 (`339:*`), so it was created later.

Text style usage on the fetched pages: **no text node inside any canonical component uses a text style** (confirmed). Styles are used only on documentation frames (e.g. `Mobile/Body/Content Bold` 25 nodes on BUTTONS `814:*`) and by Sandra's Button `353:2732` (40 labels use `Body/Caption Medium`).

**§6.2 Component properties (now with types).** No `TEXT` and no `INSTANCE_SWAP` property exists on any of the 9 canonical sets, the 5 standalone canonical components, the 9 Sandra nodes or the 74 icon sets. All non-variant properties are `BOOLEAN`.

| Set | Variant properties (options) | Boolean properties (default) |
|---|---|---|
| Button `354:1501` | Type (Primary, Default, Secondary, Tertiary, Outlined, Destructive); Size (Large, Medium, Small); State (Default, Hover, Selected, Loading, Disabled) | With Right Icon#257:10 (true), With Left Icon#257:20 (false), With Text#311:495 (true), Tags#417:5 (false), Loading button#631:0 (false) |
| Badge `354:1850` | Type (Destructive, Neutral, Primary, Secondary-Purple, Success, Warning); Filled (False, True); **Size** (Medium, Small) | Close Icon#342:0 (false) |
| Input `374:4251` | State (Destructive, Disabled, Hover, Focused, Default); Type (Input fields, Text area) | 15 booleans as in audit, ids `#305:286`…`#1192:0` |
| Dropdown item `375:2961` | State (Default, Hover, Focus, Disabled); **Supporting text (False only)**; Type (Default, With Divider, Highlighted) | Show Avatar, Show Leading Icon, Check, Show Label Text (all false) |
| `_Scroll bar` `375:3011` | Length (25%, 50%, 75%) | none |
| Base Avatar `946:3543` | **none returned (set error, C2)** | none |
| Full_length_Avatar `946:3588` | Size (Large - Default, Medium) | Show Avatar (true), Show arrow (true) |
| Modal, Card ×3, Empty State, Button `815:17556` | standalone | none |
| `301:54877` Input dropdown menu (Sandra) | standalone | Show _Scroll bar#308:494 (false) |
| Icons (74 sets on ICONS) | `Property 1` only | none |

The `Supporting text` variant property has a single value, so it does nothing. Sandra's Input `305:69979` carries three extra booleans copied from Button (`With Right Icon#379:0`, `With Left Icon#379:1`, `With Text#379:2`); her dropdown item `295:14015` has an extra `With CheckBox#376:0`.

**`301:54877` Input dropdown menu** (§0 "could not locate"): COMPONENT, 320x272, inside frame `Input Fields` `295:13834` on DRAFT - SANDRA, published, updated 2025-11-06. Horizontal auto layout, padding 4/2 (bound), radius 10 (bound), one hidden search row `301:54741` (inner input radius 16) and `Frame 18` `301:54743` (fixed 316x264, vertical) holding 6 instances of Sandra's dropdown item `295:14015`. It is nested (hidden) in every canonical Input variant as `Input dropdown menu` (e.g. `374:4387`). Construction issue in Part 2 (I5).

**Sandra's duplicate sets** (§0): structure compared variant by variant (size, padding, gap, radius, text size/line height/weight, solid fills).

| Pair | Result |
|---|---|
| Button `255:1944` vs `353:2732` | Same 48 variant names; 8 identical, 40 differ. `353:2732` labels use `Body/Caption Medium` (500), `255:1944` uses hard-coded 700. Widths 104 vs 106. |
| Canonical `354:1501` vs either | Canonical has 3 extra (Primary Disabled S/M/L); 0 identical variants. In both Sandra sets **every Large is 44px** and widths hug the label (106 or 104); the canonical has 44/52/56 (see B1). Sandra's Loading variants are 130–138 wide (spinner visible), canonical Loading is 110 (spinner hidden). |
| Badge `342:1701` vs `353:3578` | 23 of 24 identical (only Primary/False/Small differs: 69 vs 59 wide). |
| Badge `342:1701` vs `353:3439` | 9 identical, 15 differ (3439 is 10–16px wider on Medium; Warning/Filled/Small `353:3439` set is 16px tall with 10/12 400 text, an outlier). |
| Canonical Badge `354:1850` vs Sandra's | No shared variant names (`Size` vs `Property 3`). Sandra's Small is **24px** tall and hugs its label; canonical Small is **28px** and mostly fixed 89px wide. Sandra's labels are weight 500, canonical 600. Sandra's sets include both `Succes` and `Success` values. |
| Input `374:4251` vs `305:69979` | Same 10 names, all 10 differ. |
| Dropdown item `375:2961` vs `295:14015` | Same 6 names, all 6 differ. |
| `_Scroll bar` `375:3011` vs `295:14037` | Identical. |

**§7 / icon set details** (ICONS `20:6`, 74 sets / 151 variants confirmed): every variant is 24x24; every set has one variant property `Property 1`. Visible strokes: 1.5px on 221 vectors, **2.0px on 20 vectors in 8 sets** (Info_Circle `946:3754`, Danger `946:3769`, More `946:3916`, Calendar `946:4087`, Calendar_Tick `946:4120`, Map `946:4437`, Lock `946:4446`, Password `946:4466`), 1.0px in Play circle `1864:14548`, 1.8px in search icon `2249:8083`. Duplicates confirmed: Home `946:3819` and `946:3933`; Wallet Add `946:3649` and `991:996`. Ink (visible artwork) extents: 20x20 on 45 variants, 22x22 on 34, others 13.6–21.5 (see F-IC1).

**§5 Spacing and radius, canonical components only** (the 12 canonical nodes of §6.3; audit counted 38 subtrees including drafts, so totals differ; values and bound/unbound status confirmed):

| Kind | Value → binding (count) |
|---|---|
| Radius | 8 hard-coded 102; 4 `Spacing/xs` 78; 4 hard-coded 18; 9999 remote rounded-full 14; 3 hard-coded 12; 10 `Radius/m` 8; 6 `Radius/sm` 5; 8 `Spacing/s` 4 (Input fields); 2.77 and 7.2 hard-coded 3 each; 999 `Radius/Round` 3; 4 `Radius/s` 2; 16 `Radius/ml` 1 |
| Padding (per side) | 8 `Spacing/s` 199; 16 `Spacing/sm` 164; 2 `Spacing/xxs` 111; 14 hard-coded 51; 2.25 hard-coded 48; 3 hard-coded 48; 4 `Spacing/xs` 45; 10 hard-coded 38; 8 hard-coded 15; 24 `Spacing/m` 14; 4 hard-coded 12; 3.69 and 6.75 hard-coded 6 each; 32 `Spacing/ml` 4; 64 `Spacing/xxl` 4; 17, 13 hard-coded 2 each |
| Gap | 8 hard-coded 105; 6 hard-coded 37; 8 `Spacing/s` 15; 10 hard-coded 13; 4 hard-coded 6; 24 `Spacing/m` 6; 2 `Spacing/xxs` 6; 4 `Spacing/xs` 3; 16 `Spacing/sm` 2; 32 `Spacing/ml` 1; 1 hard-coded 1 |
| Solid paints | fills: 323 variable, 34 style, 106 hex; strokes: 86 variable, 8 style, 14 hex |

**§8 rows checked against REST**
- #3 confirmed (two ids). #4 confirmed, and **6 more label mismatches** on the Colors page: Error400 `354:1292` label `#F98686` (that is Error300's value) vs fill `#F76E6E`; Warning100 `354:1317` `#FFEECC` vs `#FFECCD`; Warning200 `354:1321` `#FFE5B3` vs `#FFE3B4`; Warning400 `354:1329` `#FFCC67` vs `#FFC768`; Warning500 `354:1333` `#FFBB34` vs `#FFB536`; Orange300 `354:1436` `#FFDA9B` vs `#FFE3B4`. Full list: 15 swatches out of 56.
- #15 confirmed exactly (Large 44/52/56, Loading L 44, Primary L label 16/20). #16 corrected by C7. #12 confirmed and larger than stated: `Spacing/xs` alone is bound to radius 1424 times on the fetched pages.
- #14: `Radius System/rounded-full` is remote (C5), so the three "round" values come from two files.
- #21: the "Selected" ring is a second drop shadow with spread 3 on the base frame (effect list `DROP 3`), confirmed on all 15 Selected variants.

---

## Part 2. Beyond tokens: alignment and construction

Severity: **high** = a user of the shipped product would see it; **medium** = visible in Figma (documentation, set layout, designer handling); **low** = cleanup. "Hidden" means the layer is off by default and appears when a boolean property is switched on.

### Button `354:1501` (51 variants) — render `shots-2/354-1501@2x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| B1 | Height changes with type and state at the same size | Large: Primary `354:1550` 52, Secondary `354:1604` 56, Default `354:1649` 44, Outlined `354:1691` 56, Destructive `354:1732` 52, Destructive Selected `354:1741` **56**, Primary Loading `354:1555` **44** | Selecting a Large Destructive button grows it 4px; entering Loading shrinks a Large Primary 8px. In the render the third row of Primary (Large) is visibly taller than the Loading row below it. | One height per size for every type and state (S 36, M 40, L 48 proposed) | high |
| B2 | Width and label position change between Default and Hover | Outlined S/M/L Hover `354:1669`, `354:1682`, `354:1695`; Outlined M/L Default `354:1678`, `354:1691`; Destructive Hover `354:1709`, `354:1723`, `354:1737` | These 8 variants have padding 14 on the variant itself (no `_Button base`), width **106** vs **110** for the other 43; label x = 14 vs 16, so the label jumps 2px and the button shrinks 4px on hover | Same structure and padding (16) in every variant | high |
| B3 | Large padding differs by type | Primary L `354:1551` and Destructive L `354:1733` padding 16/16/16/16 (height from padding); Secondary/Outlined L padding 8/16 with height fixed by "fill" to 56 (`354:1605`); Default L padding 8/16 with height 44 | Two construction methods for the same size: label T = 16 on Primary, 18 on Secondary/Outlined, 12 on Default | Fixed height per size, padding 0/16, label centred | medium |
| B4 | Label size differs inside one size | Primary Large labels `354:1553`… 16/20 700; all other Large labels 14/20 | Large Primary label 2px bigger than Large Secondary next to it | 16/24 for every Large (or 14/20 everywhere) | high |
| B5 | Gap differs | `_Button base` gap 10 on Primary S Default `354:1503` and S Disabled `1787:14074`; 8 on the other 49 | 10 is also off the 4px grid | 8 | low (no visible effect while only the label is shown; visible when an icon is on) |
| B6 | Mixed sizing modes | Variant frames: 17 HUG/HUG, 34 HUG/FILL; `_Button base`: 37 HUG/FILL, 11 HUG/HUG | Same component, two resizing behaviours | HUG width, FIXED height on every variant | medium |
| B7 | Loading state shows no spinner | `State=Loading` `354:1507`, `354:1531`, `354:1555`: spinner frame `354:1512` is hidden and bound to boolean `Loading button`; spinner glyph `354:1514` is 10.5x10.5 at (108.75, 12.75) inside a 24x24 frame with padding 3.69/6.75 and radius 2.77/7.2 | A Loading button looks like Default with a paler label unless the boolean is also set; when shown, the spinner frame is 24 tall against a 20px label line and sits at half-pixel positions | Spinner always visible in Loading, 16x16 icon on whole pixels, remove the boolean | high |
| B8 | Double border | Outlined S Default `354:1664` has a 1px inside stroke on the variant **and** on `_Button base` `354:1665` | Two strokes on the same edge (the variant stroke is a different colour) | One stroke on one layer | low |
| B9 | Alignment settings differ | Text align CENTER on `354:1505`, `1787:14076`, LEFT on the other 49; `Frame 1` main axis CENTER on 2 variants, MIN on 49 | No visible effect while text hugs; becomes visible if a fixed width is set | One setting (CENTER) | low |
| B10 | Hidden tag and icon positions stale | Tag `_Button base` `631:38851` 22x20 at x 102; arrow `631:45900` at x 134 (outside the 110px frame) | Hidden layers keep stale coordinates; they re-flow when shown | none (auto layout fixes on show); verify icon 16 vs line 20 is centred (it is: icon y 10, label centre 18) | low |
| B11 | Set layout | Primary Disabled variants `1787:14073`/`13958`/`13965` placed at y 268 and 272 while their row is at 268/272/… ; columns at x 20, 280, 502, 778 | Ragged grid in the set (see render, row 4) | Variants on a regular grid | medium |
| B12 | Standalone `Button` `815:17556` | A published COMPONENT that only wraps an instance of `Type=Primary, Size=Medium, State=Default` `354:1526` | It is the only "Button" a library user can find (C1) and it has no properties | Publish `354:1501`, delete the wrapper | high |

### Badge `354:1850` (24 variants) — render `shots-2/354-1850@2x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| G1 | Label not centred | Success/False/Small `354:1863`: label L 28, R 20 (4px right of centre). Destructive/False/Small `354:1855`: L 16, R 8 (4px). Primary/False/Small `354:1851`: L 16, R 8 | Padding is asymmetric: `[4,8,4,16]` (T,R,B,L) on Primary, Destructive, Success, Neutral outline Small; `[4,8,4,8]` on Warning outline Small `354:1859`; `[4,16,4,16]` on the other 19 | Symmetric padding (8 or 12 each side) | high |
| G2 | Fixed widths instead of hug | 23 of 24 variants are FIXED width (Small 89, Medium 120); only `354:1851` hugs (68). Labels `Chip label` are fixed-width text boxes (`textAutoResize HEIGHT`) of 39–93px | Badge width does not follow the label: "Pending" sits in 89px with 25px each side, "Friday, 18 July" in the same 89px overruns | HUG width, label `WIDTH_AND_HEIGHT` | high |
| G3 | Label overruns the padding | Neutral/False/Small `354:1868` content 67 in 65 available (L 15 vs padding 16); Secondary-Purple Small `354:1873`, `354:1897`, `354:1901` content 67 in 57 (L 11 vs 16); Medium Neutral/Purple `354:1922`, `354:1927`, `354:1951`, `354:1955` content 93 in 88 (L 13.5 vs 16) | Text closer to the edge than the padding allows | Hug width (G2) | high |
| G4 | Half-pixel label positions | Labels at x 22.5 (`354:1879`), 29.5 (`354:1906`, `354:1933`), 20.5 (`354:1910`, `354:1938`), 32.5 (`354:1914`, `354:1943`), 31.5 (`354:1918`, `354:1947`), 13.5 (`354:1923`, `354:1928`, `354:1952`, `354:1956`) | 13 labels render on half pixels (blurry at 1x) | Whole-pixel positions (follows from G2) | medium |
| G5 | Medium Filled padding larger than the box | `354:1932`, `354:1937`, `354:1942`, `354:1946`, `354:1951`, `354:1955`: padding T/B 8, height 32 (max height `h-8`), label line 24 → needs 40 | Content is squeezed by auto layout; Medium Outline uses padding 4 | Padding 4 (or height 40) | medium |
| G6 | Small vs Medium proportions | Small 28 tall with 10/20 label (line box 2x font); Medium 32 with 14/24 | Small badge has a 20px line box for 10px text, so the label looks low-density and the height (28) does not match Sandra's 24 | Small 24 with 12/16, Medium 32 with 14/20 (proposal) | medium |
| G7 | Close icon chip off grid | Hidden `MDS-Public-TW-Chip` frames: Small 12x12 with padding 2.25 and radius 3 (`354:1853`…), icon `x` 7.5x7.5 at x.25 positions; Medium padding 3 and icon 10x10 (`354:1908`…); wrapper `Frame 7229` gap 15 on 6 variants | Fractional sizes and positions | 16x16 chip, 12x12 icon, padding 2 | medium (visible when `Close Icon` is on) |
| G8 | Text wrapper gap | `Frame 7253` gap 10 on all 24 (only one child) | Harmless now; wrong when a second child is added | 4 | low |
| G9 | Set layout | Variant x positions in the set: Small outline row 20, 155, 273, 395, 524, 638; Small filled row 20, 121, 234, 332, 430, 553; Medium rows 20, 149, 278, 409, 545, 676 | Gaps between badges vary from 9 to 46px, so columns do not line up (render rows 1 and 2) | Regular grid | medium |

### Input "Component 4" `374:4251` (10 variants) — render `shots-2/374-4251@2x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| I1 | Corner radius changes on hover/focus | Default field `374:4362` radius **6** (`Radius/sm`); Disabled/Hover/Focused/Destructive fields `374:4259`, `374:4284`, `374:4310`, `374:4337` radius **8** (`Spacing/s`) | The corner visibly sharpens or softens when a user hovers or focuses | One radius token for all states | high |
| I2 | Default variant built differently | `374:4356` has no `Input with label` wrapper; field is named `Component 3/Default` and sits directly under the variant; the other 4 field variants nest `Input with label` > `Input` | Overrides do not carry across states (swapping state resets label and helper text) | One structure in all variants | medium |
| I3 | Label to field spacing differs | `Input with label` gap 6 on Disabled/Hover/Destructive (`374:4253`, `374:4278`, `374:4331`) and text areas; **8** (bound) on Focused `374:4304` | Label moves 2px when the field gets focus | Same gap (8) | high (visible with `Show Label` on) |
| I4 | Label row not auto layout, with a fake character | `Frame 7236` (`374:4357`, `1270:13113`…) is a fixed 126x20 frame without auto layout; `Frame 18` too; the "required" mark is a text `.` at 34px with line height 0, 7x0, at (115, 1) (`374:4361`) | Required mark position is hand-placed; long labels overlap "(Required)" | Auto layout row, gap 4, an asterisk or icon at the label size | high (with `Show Label`/`Required`) |
| I5 | Dropdown menu row misaligned | Nested `Input dropdown menu` `301:54877`: row 1 `308:79234` shows its checkbox (`I308:79234;375:4496`, 16x16) so its text starts at x 56; rows 2–6 hide it and start at x 16 | 40px text misalignment between the first and other rows when `Show Dropdown` is on | Same checkbox visibility on all rows; use canonical dropdown items `375:2961` | high |
| I6 | Inline dropdown (country/currency) padding larger than its box | `Dropdown` `374:4372`, `374:4263`, `374:4288`, `374:4314`, `374:4341`: height 24, padding T/B **16** (bound `Spacing/sm`), L 4, R 16; the second variant `374:4366` padding 10/12/10/14. Chevron `374:4368` 19x19 at y 12.5 | Content needs 56px in a 24px box; two "Dropdown" frames with different paddings; chevron off-grid and on a half pixel | Padding 0/8, chevron 16x16 or 20x20 on whole pixels | medium (hidden by default) |
| I7 | Leading text baseline | `Leading text` `374:4369`, `374:4371`, `374:4266` "RWF": 12/14, fixed 25x24 box, top-aligned; main text `374:4376` 16/24 centred | RWF line box centre at y 17 vs input text centre at y 22: 5px high | 14/20 with `textAlignVertical CENTER`, hug | high (with `Show Currency`) |
| I8 | Off-grid field padding | Field padding 10/14 (all 10 variants); label gap 6; text area total height 154 (`374:4389`…) | Height 44 works only because 10+24+10; text area 154 is off the 4px grid | Padding 8/12 or 12/16 with explicit height 44/48 tokens; text area 152 or 160 | medium |
| I9 | Mixed sizing | Input field variants FILL/HUG; Text area variants HUG/HUG; `Label` text in text areas HUG on one copy (`374:4395`) and FIXED on the other (`374:4396`) | Text areas do not stretch when the instance is resized horizontally | FILL width for every variant | medium |
| I10 | Hidden icons overlap at one spot | `Base Avatar` `374:4363`, `Profile` `374:4364`, `Payment method icon` `374:4370`, `Dropdown` `374:4372`, `Leading text` `374:4371` all stored at x 14 | Works because auto layout re-flows on show; icons 16 (Profile), 14 (Tick, info), 20 (arrow), 24 (avatar) all centred on y 22 | Use one 20px icon size for leading/trailing slots | low |

### Input dropdown/menu item `375:2961` (6 variants)

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| D1 | Highlighted row height | `Type=Highlighted` `375:3003` 72 tall, padding T/B 24 (bound `Spacing/m`); other types 44 with padding 10 | Mixing types in one list breaks the row rhythm by 28px | Same height; highlight with fill only | high |
| D2 | Mixed sizing across states | Text wrapper `Frame 7240` (Default `375:2965`) main CENTER, `Content` HUG; in Hover/Focus/Disabled/Divider/Highlighted the wrapper is `Frame 7237` main MIN and `Content` FILL (`375:2974`…) | Default and Hover lay out differently | One structure | medium |
| D3 | Variant width | All 6 variants FIXED 137 wide; hidden secondary text `375:2969` is 142 wide | Turning on supporting text overflows by 5px | FILL or ≥ 240 | medium |
| D4 | Icon sizes | Check icon `Tick` `375:2986` 15x15 at y 14.5; leading `Profile` 16x16; avatar 24x24; online dot `Base State Indicator` 4.5x4.5 absolute at (57.5, 26) | 15 and 4.5 are off grid; half-pixel positions | 16 and 8 (or 6) on whole pixels | medium (hidden by default) |
| D5 | Off-grid spacing | padding 10/14, text gap 2, leading gap 24 | | 12/16, gap 4, 12 | low |
| D6 | Dead variant property | `Supporting text` has only `False` | | Delete or make it a boolean | low |

### `_Scroll bar` `375:3011` (3 variants)
No alignment issues found. Construction notes (low): track `Scroll bar` `375:3013` has no auto layout; thumb heights 58 / 116 / 174 are off the 4px grid (25 % of 232); thumb radius 8 on an 8px-wide bar (4 is enough); variant gap 10 with one child.

### Base Avatar `946:3543` (22 variants) — render `shots-2/946-3543@2x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| A1 | Set error | duplicate `Type=Images, Size=Medium` `946:3578`, `946:3580`; no property definitions (C2) | | Remove one | high (blocks publishing) |
| A2 | Illustration scale not proportional | `Avatar Illustration`: Huge 64 → 34 (`946:3545`), Extra Large 56 → **34** (`946:3547`), Large 48 → 28, Medium 40 → 22, Small 32 → 18, Extra Small 24 → 14, Tiny 16 → 8 | Huge and XL show the same-size glyph; ratio jumps 53 %→61 %→58 %→55 %→56 %→58 %→50 % | One ratio (e.g. 50 %: 32/28/24/20/16/12/8) | high |
| A3 | Initials line heights inconsistent | `KS` text: Huge 24/36 `946:3559`, XL 20/32 `946:3561`, Large 16/26, Medium 16/22, Small 14/24, XS 12/16, Tiny **8/18** `946:3571` | Large and Medium use the same font size with different line heights; Tiny's 18px line box is taller than its 16px circle (y −1) | Line height = font size × 1.25 or a style per size | medium (ink is centred within ±0.4px, so not visible) |
| A4 | Extra Small letter variant padding | `946:3568` 24x24 FIXED with padding 14/17/14/17 | Padding larger than the frame; label still lands at (4.5, 4) on a half pixel | Padding 0, centre alignment | medium |
| A5 | XL initials on a half pixel | `946:3561` at x 15.5 | | Whole pixel | low |
| A6 | Three construction methods | Icon and Letter variants: FIXED frame, radius bound to remote `rounded-full`, fill `Neutrals200`; Images variants: HUG frame with **gap 10** around a single `ELLIPSE` `IMG`, no radius, no fill | Swapping Type changes resize behaviour; images can't get a border or fallback colour | One FIXED circular frame with image fill | medium |
| A7 | Illustration stroke | `Component 2` vector stroke 0.4px inside the illustration (e.g. `I946:3557;202:11298;202:11296`) | Hairline that disappears at small sizes | Fill-only artwork | low |

### Full_length_Avatar `946:3588` (2 variants) — render `shots-2/946-3588@2x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| F1 | Name block on half pixels | Large `946:3591` at (101, **17.5**), name `946:3592`, role `946:3593` at y 47.5 | Block is 49 tall (29 + 1 + 19) inside 84 | Whole pixels: line heights in px so the block is 48 | medium |
| F2 | Percentage line heights | Name 24 at 120 % = 28.8px, role 16 at 120 % = 19.2px (Large); 20/24 and 12/14.4 (Medium) | Fractional line heights; block gap 1px (Large) vs 0 (Medium) | Text styles (Body/Feature Bold 24/32, Caption 14/20) | medium |
| F3 | Padding differs by size | Large padding 10/13 gap 24; Medium padding 10/10 gap 16 | 13 is off grid | 12/12 and 8/8, gaps 16/12 | medium |
| F4 | Arrow icon size | `vuesax/linear/arrow-square-down` `946:3594`, `946:3600` are 38x38 with the square outline vector **hidden**, so only an 11x5.6 chevron shows | 38px box with a small chevron; not one of the 24px ICONS | 24px `Arrow_Square_Down` `Linear/NoSquare` | high |
| F5 | Nests the DANIEL avatar | `946:3590` → `423:14642` (DRAFT - DANIEL) | | Canonical `946:3543` | medium |

### Modal `2147:20` — render `shots-2/2147-20@2x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| M1 | Footer buttons are not Buttons | `Frame` `2147:29` (Cancel, 80x**34**, radius **10**, stroke) and `2147:31` (Confirm, 87x34, radius 10); labels 14 / **18.23 (Auto)** | Button S is 36 and M 40 with radius 8 and 14/20 labels, so modal buttons are 2–6px shorter and rounder than every other button | Instances of `354:1501` Size=Medium | high |
| M2 | Close control is a text glyph | `✕` `2147:26` 14x21 text box, line height Auto 20.83, at y **34.5** | Glyph ink sits ~1px lower than the title ink (title ink centre −0.4, ✕ +0.57 vs header centre); not a 24px icon; no hit area | `Close` icon 24px in a 32px button | high |
| M3 | Header height off grid | `Header` `2147:24` 376x26 (title 18/26, no style) | 26 not on the 4px grid; 18/26 is not a text style | Body/Highlight 18 with 24 or 28 line height, header 32 | low |
| M4 | Footer cross-axis | `Footer` `2147:28` cross alignment MIN | No visible effect while both buttons are equal height | CENTER | low |

### Card `2146:314`, Card / With Action `2146:10891`, Card / Selected `2146:10898` — renders `shots-2/2146-*@2x.png`
No alignment issues found in the three cards: padding 24 and gap 8 bound on all three, eyebrow dot 8x8 centred on the 16px eyebrow line (y 28 = 24 + 4), heights 144/172 on the 4px grid, text boxes fill the 312px content width. Construction notes:
- C-1 (medium): `Card / Selected` stroke **1.5px** vs 1px on the other two (inside stroke, so content does not move, but the border weight jumps on selection).
- C-2 (medium): "Learn more →" `2146:10897` uses a text arrow; it is not an icon or a link/Button component.
- C-3 (low): the three are separate components rather than one set (audit §6.3 confirmed).

### Empty State `2148:31` — render `shots-2/2148-31@2x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| E1 | CTA is not a Button and sits on a half pixel | `CTA` `2148:36` 127x34 at x **136.5**, radius 10, label `2148:37` 14/18.23 at x 152.5 | Same as M1, plus blurry at 1x | Button instance (even width) | high |
| E2 | Icon is a text glyph | `⌕` `2148:33` 16x31 text box at y 80.5 in the 64px circle `2148:32`; ink 13.4x13.7, centre 1.07px below the circle centre | Glyph is 21 % of the circle (avatars use 50–60 %) and depends on font fallback | 24–32px search icon instance | high |

### Foundations

**Colors page `354:1230`** — render `shots-2/354-1234@0.5x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| F-C1 | Labels not centred in swatches | 56 `Color Card Base` frames (e.g. `354:1239`): label stack top space 41, bottom 39 | Labels 1px below centre in every swatch; 21 of 56 number/hex labels 0.5px off horizontal centre | Auto layout swatch with centred stack | medium |
| F-C2 | Swatch geometry | Swatches 124x**122** (not square, 122 off grid), radius **30** (no token), not auto layout | | 120x120 or 128x128, radius token | low |
| F-C3 | Rows do not fill the card | `Color Row` frames are 1244 wide inside a 1308px content area (card `354:1233` 1436 − 2×64) | 64px extra space on the right of every row | FILL width or centred | medium |
| F-C4 | Page frame spacing off grid | `Colors` padding 80/82, gap 77 (same on Typography `946:3128`, Icons `946:3641`, Shadows `946:4862`) | 82 and 77 off the 4px grid | 80 / 80 | low |
| F-C5 | Title Header geometry | in every Title Header instance `Frame 7241` is 838.64 wide; logo `Logo` 86x79.31 at y 107.34; subtitle reads "Albers system" on every page | Fractional sizes on every documentation header | Whole pixels; correct subtitle | low |
| F-C6 | Wrong labels | 15 label/fill mismatches (Part 1, §8 rows) | | Labels from variables | medium |

**Typography page `946:3128`** — renders `shots-2/946-3223@0.5x.png` (desktop body), `shots-2/946-3140@0.5x.png` (desktop headings)

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| F-T1 | Specimen rows overlap | Desktop Body `Main Colors` `946:3224`: horizontal wrap, **fixed height 2217**, row spacing 64 requested; actual gaps between rows −6.7 (`946:3225`→`946:3238`), −6.7, 1.3, 1.3, 17.3, 17.3, 17.3, 25.3, 25.3; row y positions fractional (279.3, 494.6, 709.9…) | In the render the divider lines under Hero Bold, Hero Standard and Feature Bold are hidden by the overlap; spacing is uneven down the page | Vertical auto layout, HUG height, gap 64 | medium |
| F-T2 | Section clips its content | Desktop Headings `Body` `946:3140` fixed 2405 tall, child `946:3141` is 2415 | 10px overflow | HUG | low |
| F-T3 | Specimen widths differ | `Preview` text boxes fixed: 580 (`946:3237`), 476, 421, 392, 282, 304, 324… for the same sentence | The sample wraps at a different point in every row, so sizes can't be compared by line length | Same width (e.g. 640) or HUG | medium |
| F-T4 | One row fixed height | `Heading 1_Hero` `946:3142` FIXED 509 while siblings HUG | 39px empty space under Display 1 | HUG | low |
| F-T5 | Row names do not match styles | Rows named `Heading 1_Hero` (Display 1), `Heading 2_Hero` (Display 2), `Heading 3_Title` (Heading 1), `Heading 4_Title` (Heading 2), `Heading 5_Title` twice (Heading 3 `946:3194` and Heading 4 `946:3207`) | | Row name = style name | low |
| F-T6 | Label chips | Chips 38 tall with Inter 18 / Auto (21.78) labels (`946:3228`…) | Off grid | 36 or 40 with px line height | low |
| F-T7 | Mobile row heights differ by 1px | Mobile Feature Bold row `946:3417` 192 vs Feature Medium/Standard 191 (20.52 vs 20.5 line height) | | One line height (20) | low |

**Icons page** — render `shots-2/946-3644@0.5x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| F-I1 | Built with groups, not auto layout | `Body` `946:3643` and `Main Colors` `946:3644` have no auto layout (Colors, Typography and Shadows pages do); 7 `GROUP`s hold the icons | `Main Colors` is 1395 tall inside a fixed 1297 `Body` (98px overflow) | Auto layout grid like the other foundation pages | medium |
| F-I2 | Uneven grid | Icon column step 75, 74, 74 in `Group 5`; Wallet Add `946:3649` at y 147 vs siblings at 144 and 93 tall vs 96 (`946:3669`); `Group 7` header `946:4280` at x 102 vs 96 elsewhere; `Group 2` at y 931 vs `Group 3`/`Group 1` at y 949 (18px); gutters between groups 176 and 64; `Group 1` `946:4442` right edge 1420 past the 1340 content edge; `search icon` `2249:8083` floats at (1055, 744) inside Group 7's row | Visibly ragged layout | Fixed 64px cells, gap 8 or 16, one header offset | medium |
| F-IC1 | Mixed stroke weights | 2.0px strokes in 8 sets (Part 1 §7) next to 1.5px; Play circle 1.0px; search icon 1.8px | Heavier icons in the same row | 1.5px everywhere | high (icons in product) |
| F-IC2 | Optical size and centre | Ink extents 20x20 on 45 variants, 22x22 on 34; Calendar_Tick bulk `946:4121` ink centre 1.0px right of centre; Wallet Add linear `946:3650` ink 22.5px (touches the 24px edge) | Mostly from the vuesax source; acceptable for linear vs bulk, but Calendar_Tick should be re-centred | Re-centre `946:4121`; live area 20 or 22 by rule | low |

**Shadows page `946:4862`** — render `shots-2/946-4865@0.5x.png`

| ID | Finding | Nodes | Measured | Should be | Sev. |
|---|---|---|---|---|---|
| F-S1 | Only the two local styles are documented | `Rectangle 4` `946:4866` (Float), `Rectangle 5` `946:4867` (Subtle) | The most used shadow, remote `Shadow/xs` (162 uses), and `Drop Shadow/xs` (254) are not shown | Document the elevation set actually used | medium |
| F-S2 | Specimens not centred | 338x338 specimens at x 96 and 498 in a 999 frame: left space 96, right space 163 | | Centre or fill | low |
| F-S3 | Shadow offsets off grid | Float x2/y2/blur 26; Subtle x5/y5/blur 30/spread −10 (style nodes `90:4664`, `90:4667`) | Not multiples of 4 (team note asks for grid multiples) | 0/4/8… offsets | low |

### Cross-cutting construction findings

| ID | Finding | Evidence | Sev. |
|---|---|---|---|
| X1 | Canonical components depend on draft and remote components (C8) | Input → Sandra's Badge/Checkbox/dropdown/scroll bar/`301:54877`; Full_length_Avatar → DANIEL's avatar; Buttons → remote `arrow-right`; Badges → remote `x` | high |
| X2 | Newest pages reference a library copy of this file (C9) | Title Header `2147:14`, `2146:309`, `2148:26`, `2149:233` (remote, key of `353:2121`); Login/Sign Up inputs (5 remote `State=Default, Type=Input fields`) | medium |
| X3 | Text line heights in 4 units | px (most), FONT_SIZE_% (Full_length_Avatar, Body/Highlight Medium), INTRINSIC "Auto" (Modal `2147:26`, `2147:30`, `2147:32`, Empty State `2148:33`, `2148:37`), and 0px (`374:4361`) | medium |
| X4 | No component uses a text style | 0 of the canonical component text nodes; labels at 10/20 600, 14/24 600 have no matching style | medium |

---

## Part 3. Updated priority list (25)

Merged from audit.md §8 (40 rows, cited as §8 #n) and Part 2. Ordered by user impact, then by how much other work depends on it.

| # | Fix | Source | Proposal |
|---|---|---|---|
| 1 | Canonical Button and Base Avatar are not in the published library; drafts are | C1, C2, B12, A1 | Delete duplicate `946:3580`, publish `354:1501` and `946:3543`, unpublish (hide) Sandra's `255:1944`/`353:2732` and the wrapper `815:17556`. |
| 2 | Button heights differ by type/state at one size | B1, B3, §8 #15 | Rebuild on one frame: S 36 / M 40 / L 48, fixed height, padding 0/16, same for every state. |
| 3 | 8 Button variants built without the base frame; label jumps 2px on hover | B2, C7, §8 #16 | Rebuild those 8 on the shared structure; padding 16 everywhere. |
| 4 | Badge labels off-centre and overrunning, half-pixel text | G1–G4 | HUG width, symmetric padding, label auto width; Small 24 / Medium 32. |
| 5 | Canonical components nest draft and remote components | C8, X1, F5, §8 #32 | Re-point nested instances to canonical masters (badge, checkbox, menu item, avatar, icons) before archiving drafts. |
| 6 | Input radius 6 vs 8 between states; Default built differently | I1, I2 | One field structure in all 10 variants, radius one token (8). |
| 7 | Modal and Empty State buttons are hand-built 34px frames | M1, E1 | Replace with Button instances (Medium). |
| 8 | Text glyphs used as icons (✕, ⌕, →) | M2, E2, C-2, §8 #39 | Swap for 24px icon instances from ICONS. |
| 9 | Text contrast failures | §8 #35 | Error text `Error700`, new Warning800/Success800 for badge text, `Neutrals500` minimum for secondary text. |
| 10 | UI mark contrast failures (borders, focus rings) | §8 #36 | Add a ≥3:1 border token; focus ring `Primary/Primary` 2px. |
| 11 | No Focus/Pressed state; "Selected" is a weak ring; Loading shows no spinner | §8 #19, #21, #18, B7 | States Default/Hover/Focus/Pressed/Disabled/Loading on every type; spinner always on in Loading; delete `Loading button` boolean. |
| 12 | Input label row, required mark, currency text and inline dropdown misaligned | I3, I4, I6, I7 | Auto-layout label row (gap 4, real asterisk), gap 8 in all states, 14/20 centred leading text, dropdown padding 0/8. |
| 13 | Dropdown menu first row offset 40px; Highlighted row 72 vs 44 | I5, D1, D2 | Same checkbox visibility per row; one height and structure for every menu item type. |
| 14 | Avatar scaling and construction inconsistent | A2–A6, F1–F4 | One illustration ratio, initials as styles, one circular frame type, px line heights, 24px arrow icon. |
| 15 | Black/white duplicates: 3 black variables, 3 whites (1 variable + 2 styles) | C3, C4, §8 #1, #2 | Keep `90:3459` `#10161D`; alias or delete `339:6765` and `90:3660`; replace `White`/`white` styles with `Base/Base White`. |
| 16 | Remote paint styles and remote variables inside canonical components | C4, C5, §8 #7 | Replace `Gray/*`, `Neutral Gray/*`, `White`, `white`, `h-8`, `rounded-full` with local variables. |
| 17 | Off-grid spacing (10/14 input, 6 gaps, 2.25/3 badge chips, 13/17 avatar) | I8, G7, F3, A4, §8 #11 | Snap to 4px grid and bind to `space/*`; add `space/12`. |
| 18 | Radius scale vs use; radius bound to spacing variables (1424 bindings of `Spacing/xs`) | §8 #12, #13, #14 | Radius tokens 4/8/12/16/full, rebind every radius. |
| 19 | Text styles unused; four line-height units | X3, X4, C10, §8 #23, #24, #26, #27 | Apply styles in every component; px line heights only (Highlight Medium 18/24; 20.52→20; 15.96→16). |
| 20 | Icon stroke weights mixed; icons page layout ragged | F-IC1, F-I1, F-I2, §8 #31 | 1.5px for all 24px icons; rebuild the page as an auto-layout grid of 64px cells. |
| 21 | Typography page rows overlap and wrap differently | F-T1–F-T5, §8 #26 | Vertical auto layout HUG, gap 64, one specimen width, row names = style names, fix labels. |
| 22 | Colors page labels wrong and off-centre | F-C1, F-C6, §8 #4, #5 | Auto-layout swatches with centred labels generated from variables; drop the Orange row. |
| 23 | Duplicate/unused palette steps and near-duplicates | §8 #3, #6, #8, C6 | Warning300 = `#FFDD99`; snap near-duplicate hex to tokens; name or delete `339:7083`, `339:7101`, `339:7095`. |
| 24 | Naming (sets, properties, values, pages) | §8 #9, #10, #17, #34, #38, D6 | Title Case names, `Type/Size/State`, rename `Type=Default` to Ghost, drop `Supporting text`, fix typos. |
| 25 | Shadows: local, remote and ad hoc mixed; doc page shows 2 of them | F-S1, F-S3, §8 #29 | Three local elevation styles on the 4px grid plus a focus-ring style; document all. |

Also still open from §8 and not ranked above: #37 (✅ on empty pages), #40 (brand navy/gold tokens), #20 (draft-only component states), #30 (stroke colour rule), #28 (Inter/Roboto on doc pages), #25 (letter spacing unit), #22 (draft components with no variables).

---

## Part 4. Still unreadable, and what would unlock it

| Unknown | Why REST could not answer | What unlocks it |
|---|---|---|
| Variable **names**, collections, modes, per-mode values, aliases, scopes, descriptions | `GET /v1/files/:key/variables/local` returned 403 (spec: do not retry). Nodes only carry variable ids and the value resolved in the node's mode. Names in Part 1 are inferred from the first audit. | A personal access token with the `file_variables:read` scope **and** the file in a Figma **Enterprise** organisation (the variables REST endpoints are Enterprise-only); or the Plugin API (`figma.variables.getLocalVariablesAsync`) run by someone with edit access (the `@rssb.rw` account is Editor); or the desktop app's `get_variable_defs` per node. |
| Whether a dark (or product) mode exists | No node sets `explicitVariableModes`, so every node shows the default mode only. | Same as above (collections and modes). |
| Source of the 27 remote variables and the remote styles (4 effect, 19 fill, 1 grid) (which library file, whether it is a copy of this file) | REST returns only the variable/style key, not the library file key. | The library file key from the user (Assets panel > Libraries), then `GET /v1/files/:libraryKey/variables/published` (Enterprise) or `GET /v1/files/:libraryKey/styles`. |
| Names of the three unlisted local number variables `339:7083` (2), `339:7101` (10), `339:7095` (6) | as row 1 | as row 1 |
| Detached instances | REST does not mark frames that were detached from a component. | Plugin API `detachedInfo` on frames (edit or dev-mode plugin access). |
| Draft-only names not re-checked: `Primary/Primary00`, `Primary/Primary10`, `Neutrals/Base Black`, `Spacing/base`, `Gray/200` | Their read-on nodes are on DRAFT - DANIEL / DRAFT - SANDRA areas not fetched in this pass. | One more GET of `nodes?ids=560:14179,417:5113,436:14133,422:13691,421:27272` with the same token (no new access needed). |
| MOODBOARD `10:12`, Sprint 2 `562:14322`, 404 and draft screen mock-ups | Out of scope for this pass (not fetched). | Same token; `GET /nodes?ids=10:12,562:14322`. |
| Font files and whether DM Sans is self-hosted or Google | Not part of the file data. | The product codebase or the team's font source. |
| Published-library state over time (was `354:1501` ever published?) | The published lists show only the current published snapshot. | Library publish history in Figma (Libraries panel), or `GET /v1/files/:key/versions` (available to this token) to see when publishes happened. |
