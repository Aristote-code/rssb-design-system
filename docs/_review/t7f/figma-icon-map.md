# Figma icon sets → RSSB icons (T7f)

For the design team, to align the Figma ICONS page (`20:6`) with the coded set. Source: the cached Figma REST JSON (`audit/raw/rest/nodes-icons.json`, no API call), the vuesax layer inside each set's linear variant, and the Iconsax free linear SVGs. Each pair was matched by name and then checked by geometry: the bounding box of every vector in the Figma variant against every shape in the Iconsax file ("box diff" is the summed difference in px on the 24 grid; 0 is identical).

RSSB name = the vuesax layer name Figma uses (so Figma and code say the same word), except: the Figma `Home` set `946:3819` (vuesax layer named `group`) is `home-3`; `Phone` has no match. The Iconsax free download names some icons differently from vuesax (the free `arrow-right` is a triangle; the vuesax arrow-right is the free `arrow-right3`), so the "Iconsax free file" column shows what was compiled.

**Summary:** 74 component sets on ICONS (72 distinct: `Wallet Add` is there twice; the two `Home` sets are different drawings). Matched 73: 65 exact, 6 the same drawing with dot marks built differently, 2 closest only (Paste, search icon). No match: 1 (Phone). The 74 sets map to 72 RSSB names.

| Figma set | Node | vuesax layer (linear) | RSSB name | Iconsax free file | Match | Note |
|---|---|---|---|---|---|---|
| Wallet Add | `946:3649` | `vuesax/linear/wallet-add` | `wallet-add` | `wallet-add` | exact |  |
| Wallet | `946:3669` | `vuesax/linear/empty-wallet` | `empty-wallet` | `empty-wallet` | exact |  |
| Receipt | `946:3687` | `vuesax/linear/receipt-edit` | `receipt-edit` | `receipt-edit` | exact |  |
| Percentage | `946:3704` | `vuesax/linear/percentage-square` | `percentage-square` | `percentage-square` | exact |  |
| Profile | `946:3725` | `vuesax/linear/profile` | `profile` | `profile` | exact |  |
| 2users | `946:3730` | `vuesax/linear/profile-2user` | `profile-2user` | `profile-2user` | exact |  |
| User_Edit | `946:3735` | `vuesax/linear/user-edit` | `user-edit` | `user-edit` | exact |  |
| People | `946:3740` | `vuesax/linear/people` | `people` | `people` | exact |  |
| User | `946:3745` | `vuesax/linear/user-square` | `user-square` | `user-square` | exact |  |
| Info_Circle | `946:3754` | `vuesax/linear/info-circle` | `info-circle` | `info-circle` | exact |  |
| Danger | `946:3769` | `vuesax/linear/danger` | `danger` | `danger` | exact |  |
| Cake | `946:3784` | `vuesax/linear/cake` | `cake` | `cake` | exact |  |
| Search_Filter | `946:3806` | `vuesax/linear/filter` | `filter` | `filter` | exact |  |
| Home | `946:3819` | `vuesax/linear/group` | `home-3` | `home-3` | exact |  |
| Tag_Cross | `946:3832` | `vuesax/linear/tag-cross` | `tag-cross` | `tag-cross` | exact |  |
| Menu | `946:3846` | `vuesax/linear/menu` | `menu` | `menu` | exact |  |
| Add | `946:3862` | `vuesax/linear/add-square` | `add-square` | `add-square` | exact |  |
| Tick | `946:3876` | `vuesax/linear/tick-square` | `tick-square` | `tick-square` | exact |  |
| Minus | `946:3889` | `vuesax/linear/minus-square` | `minus-square` | `minus-square` | exact |  |
| Close | `946:3902` | `vuesax/linear/close-square` | `close-square` | `close-square` | exact |  |
| More | `946:3916` | `vuesax/linear/more-square` | `more-square` | `more-square` | same drawing; dot marks are built differently (box diff 9.0) |  |
| Home | `946:3933` | `vuesax/linear/home` | `home` | `home` | exact |  |
| Flag | `946:3946` | `vuesax/linear/flag` | `flag` | `flag` | exact |  |
| Delete | `946:3960` | `vuesax/linear/trash` | `trash` | `trash` | exact |  |
| Star | `946:3978` | `vuesax/linear/star` | `star` | `star` | exact |  |
| Folder | `946:3990` | `vuesax/linear/folder` | `folder` | `folder` | exact |  |
| Medal | `946:4002` | `vuesax/linear/medal` | `medal` | `medal` | exact |  |
| Heart | `946:4021` | `vuesax/linear/heart` | `heart` | `heart` | exact |  |
| Like | `946:4033` | `vuesax/linear/like` | `like` | `like` | exact |  |
| Dislike | `946:4046` | `vuesax/linear/dislike` | `dislike` | `dislike` | exact |  |
| Medal_Star | `946:4059` | `vuesax/linear/medal-star` | `medal-star` | `medal-star` | exact |  |
| Timer | `946:4074` | `vuesax/linear/timer` | `timer` | `hourglass` | exact |  |
| Calendar | `946:4087` | `vuesax/linear/calendar` | `calendar` | `calendar-2` | same drawing; dot marks are built differently (box diff 17.9) |  |
| Calendar_Tick | `946:4120` | `vuesax/linear/calendar-tick` | `calendar-tick` | `calendar-tick` | same drawing; dot marks are built differently (box diff 8.9) |  |
| Document | `946:4145` | `vuesax/linear/document` | `document` | `document` | exact |  |
| Document_Text | `946:4158` | `vuesax/linear/document-text` | `document-text` | `document-text` | exact |  |
| Category | `946:4175` | `vuesax/linear/category` | `category` | `category` | exact |  |
| Notification | `946:4192` | `vuesax/linear/notification` | `notification` | `notification-2` | exact |  |
| Save/Bookmark | `946:4207` | `vuesax/linear/save-2` | `save-2` | `save` | exact |  |
| Settings | `946:4221` | `vuesax/linear/setting-2` | `setting-2` | `setting` | exact |  |
| Edit | `946:4234` | `vuesax/linear/edit` | `edit` | `edit-2` | exact |  |
| Copy | `946:4249` | `vuesax/linear/document-copy` | `document-copy` | `document-copy` | exact |  |
| Paste | `946:4266` | `vuesax/bulk/document-normal (bulk variant only)` | `document-normal` | `document-normal` | closest: different drawing (box diff 48.5) |  |
| Arrange02 | `946:4283` | `vuesax/linear/arrange-square` | `arrange-square` | `swap-horizontal2` | exact |  |
| Arrange | `946:4288` | `vuesax/linear/arrange-square-2` | `arrange-square-2` | `arrow-swap3` | exact |  |
| Reload | `946:4293` | `vuesax/linear/refresh-square-2` | `refresh-square-2` | `refresh-square` | exact |  |
| Refresh_Right | `946:4298` | `vuesax/linear/refresh-right-square` | `refresh-right-square` | `refresh-right` | exact |  |
| Download | `946:4303` | `vuesax/linear/receive-square` | `receive-square` | `receive-square2` | exact |  |
| Arrow_Square_Up | `946:4308` | `vuesax/linear/arrow-square-up` | `arrow-square-up` | `arrow-square-up` | exact |  |
| Arrow_Square_Down | `946:4315` | `vuesax/linear/arrow-square-down` | `arrow-square-down` | `arrow-square-down` | exact |  |
| Arrow_Square_Left | `946:4322` | `vuesax/linear/arrow-square-left` | `arrow-square-left` | `arrow-square-left` | exact |  |
| Arrow_Square_Right | `946:4327` | `vuesax/linear/arrow-square-right` | `arrow-square-right` | `arrow-square-right` | exact |  |
| arrow_right | `946:4332` | `vuesax/linear/arrow-right` | `arrow-right` | `arrow-right3` | exact |  |
| arrow_Left | `946:4337` | `vuesax/linear/arrow-left` | `arrow-left` | `arrow-right3 (flip-x)` | exact |  |
| arrow_up | `946:4342` | `vuesax/linear/arrow-up` | `arrow-up` | `arrow-up2` | exact |  |
| Arrow_Down | `946:4347` | `vuesax/linear/arrow-down` | `arrow-down` | `arrow-down` | exact |  |
| Send | `946:4356` | `vuesax/linear/directbox-send` | `directbox-send` | `directbox-send` | exact |  |
| Message | `946:4374` | `vuesax/linear/messages-3` | `messages-3` | `messages-2` | exact |  |
| Mail | `946:4387` | `vuesax/linear/sms` | `sms` | `sms` | exact |  |
| Phone | `1135:15290` | `vuesax/outline/mobile` | no match |  | none | see notes |
| Mail_Notification | `946:4401` | `vuesax/linear/sms-notification` | `sms-notification` | `sms-notification` | exact |  |
| Globe | `946:4422` | `vuesax/linear/global` | `global` | `global` | exact |  |
| Location_Slash | `946:4427` | `vuesax/linear/location-slash` | `location-slash` | `location-slash` | exact |  |
| Location | `946:4432` | `vuesax/linear/location` | `location` | `location` | exact |  |
| Map | `946:4437` | `vuesax/linear/map` | `map` | `map` | same drawing; dot marks are built differently (box diff 3.0) |  |
| Lock | `946:4446` | `vuesax/linear/lock` | `lock` | `lock` | same drawing; dot marks are built differently (box diff 9.0) |  |
| Eye | `946:4451` | `vuesax/linear/eye` | `eye` | `eye` | exact |  |
| Eye_Slash | `946:4456` | `vuesax/linear/eye-slash` | `eye-slash` | `eye-slash` | exact |  |
| Security/Safe | `946:4461` | `vuesax/linear/security-safe` | `security-safe` | `security-safe` | exact |  |
| Password | `946:4466` | `vuesax/linear/password-check` | `password-check` | `password-check` | same drawing; dot marks are built differently (box diff 6.0) |  |
| Key | `946:4471` | `vuesax/linear/key` | `key` | `key` | exact |  |
| Play circle | `1864:14548` | `(none)` | `play-circle` | `play-circle` | exact |  |
| search icon | `2249:8083` | `(none)` | `search-normal` | `search` | closest: different drawing (box diff 14.0) |  |
| Wallet Add | `991:996` | `vuesax/linear/wallet-add` | `wallet-add` | `wallet-add` | exact | duplicate of 946:3649 |

## Notes

- **Phone `1135:15290`**: Figma uses `vuesax/outline/mobile` (an outline-style icon in a linear set). The free linear `mobile` file in the pack is a cropped 16x20 export with no 24 box, so the generator refuses it. Use `call` for a phone number; if a handset icon is needed, re-export `mobile` at 24x24 and add it to `docs/scripts/icon-list.json`.
- **Paste `946:4266`**: only the bulk variant names its source (`vuesax/bulk/document-normal`); the linear variant is an unnamed clipboard. Mapped to the free linear `document-normal` (a clipboard with a top tab, drawn as an outline shape rather than a stroke). Figma should swap in `vuesax/linear/document-normal`.
- **search icon `2249:8083`**: a separate stroke-only circle at 1.8px in `Primary/Primary500`, not a vuesax icon. Mapped to `search-normal` (vuesax search-normal, the free file `search`). Figma should replace this set with `search-normal` at 1.5px.
- **arrow_Left `946:4337`**: the free set has no left stem arrow; `arrow-left` is the free `arrow-right3` mirrored (identical to the vuesax drawing, box diff 0).
- **Stroke weights**: Figma has 2.0px strokes on 20 vectors in 8 sets (recheck §7). In the source icons these are the dot marks (the dot of the `i` in `info-circle`, the dots of `more-square`, `calendar`), drawn at 2 on the 24 grid; lines are 1.5. The coded set keeps that: lines 1.5, dots 2. In Figma, set the line vectors of those 8 sets to 1.5 and keep the dots at 2, and `Play circle` (1.0px) to 1.5.
- **Duplicates**: delete `Wallet Add` `991:996` (same as `946:3649`). Keep both `Home` sets only if both drawings are wanted (`home`, `home-3`); otherwise drop `946:3819`.
- **Not in Figma yet**: the coded set adds 75 icons RSSB components need (chevrons, `close`, `tick-circle`, `import`/`export`, money, people, documents, organisations). Their names are in `specs/icon.spec.json`; Figma can add the same vuesax linear icons under those names.
