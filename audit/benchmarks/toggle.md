# Switch (Figma "Toggle"): UX benchmark

Wave C1. Brief: `audit/briefs/toggle.md` (Sandra's `306:75843` `Type=Toggle`, Eric's docs `1454:27272`; Figma "Check circle" `307:76664`); shared rules `audit/briefs/README-forms.md` §8; cross-cutting decisions in [README-benchmarks-forms.md](README-benchmarks-forms.md).

Method: Mobbin standard search (element "Switch", Finance, iOS and web; the element name "Toggle" returned nothing), every screen opened with `mobbin_get_screen_detail`; nothing saved to the account. DS pages read on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Wise, web (card controls) | [screen](https://mobbin.com/screens/1e545be2-a75c-4880-8563-9dd0d0de9bfd) | Settings rows: icon disc, **title + description at the start, switch at the end**; on = dark green track + white thumb; off = mid-grey track + white thumb. No Save button on the page, so the switches apply on change. |
| 2 | Google Pay, iOS (notifications) | [screen](https://mobbin.com/screens/c716fe5e-ea90-40e7-943e-e6e0a84355c8) | Title + description rows, switch at the end; Material-style: light-blue track with a larger blue thumb that overhangs it; section headings. |
| 3 | Coinbase Wallet, iOS, dark (notifications) | [screen](https://mobbin.com/screens/081ac030-a568-4e2c-b029-7cb4c259bb1b) | On = solid blue track + white thumb; off = dark grey track + white thumb, readable against the black page; descriptions in grey. |
| 4 | Affirm, iOS (other settings) | [screen](https://mobbin.com/screens/040f06fa-0526-45c3-b39d-94e06f8d842c) | Off switch drawn as a very pale grey track with a white thumb on white: the control is barely visible (an example of the failure the brief fixes). |
| 5 | Midday, web (bank connections) | [screen](https://mobbin.com/screens/16bed1d3-979a-4872-bd3f-1d5584646d15) | Switch in the top-right of each account card; on = black track + white thumb; the off card is greyed out together with its switch (off and disabled look the same). |
| 6 | Neo Financial, iOS (notification channels) | [screen](https://mobbin.com/screens/0d64b7e3-c770-4970-8430-6678f4082fe0) | A master switch "Allow these notifications" above per-channel switches (Push, Emails); on = green track, white thumb with a green ring. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| WAI-ARIA APG Switch | https://www.w3.org/WAI/ARIA/apg/patterns/switch/ | `role="switch"`, `aria-checked`; Space toggles, Enter optional; label from visible text / `aria-labelledby`; "it is critical the label on a switch does not change when its state changes". |
| NN/g Toggle-switch guidelines | https://www.nngroup.com/articles/toggle-switch-guidelines/ | Switches "should take immediate effect"; don't mix them into forms with a Submit button; short labels naming what is on; on/off state words optional but helpful; high-contrast on colour. |
| Carbon Toggle | https://carbondesignsystem.com/components/toggle/usage/ | Only for binary actions that apply immediately and are reversible without confirmation; optional state text beside it (adjectives, three words or fewer); label and switch both clickable; small toggle shows a **checkmark when on**; read-only state stays focusable. |
| Material 3 Switch *(not re-fetched)* | https://m3.material.io/components/switch/specs | Selected: primary track, on-primary handle, optional check icon in the handle; unselected: outlined track with a smaller outline-coloured handle. |
| Apple HIG Toggles *(not re-fetched)* | https://developer.apple.com/design/human-interface-guidelines/toggles | Switch in lists for settings; label describes the setting; system "On/Off Labels" accessibility option adds a mark inside the switch. |

## 2. Pattern comparison

| Choice | Wise | Google Pay | Coinbase Wallet | Affirm | Midday | Neo | Carbon | Material 3 | Figma (Sandra) |
|---|---|---|---|---|---|---|---|---|---|
| Label side | start, switch at end | start | start | start | title in card, switch top-right | start | label above or beside | – | text after switch |
| Description | yes | yes | yes | no | yes | no | – | – | support text |
| On track | dark brand, solid | light blue | solid blue | – | black | green | blue | primary | **Primary50 (1.20:1)** |
| On thumb | white | blue, larger | white | – | white | white + ring | white | on-primary (+ optional check) | Primary |
| Off track | mid-grey filled | – | dark grey filled | **pale, near invisible** | pale (disabled-looking) | – | grey | outlined track | Primary50 |
| Off thumb | white | – | white | white | white | – | white | small, outline colour | white + 0.75px ring |
| State mark beyond position/colour | none | none | none | none | none | ring | check (small), optional text | optional check icon | none |
| Save button on the page | no | no | no | no | no (card actions only) | no | must apply at once | – | – |

## 3. Recommendation

The brief already fixes Figma's 1.20:1 tracks and its misnamed states. Keep it, with three refinements:

1. **On also shows a tick in the thumb** (change). Position and colour alone make the state hard to read for colour-blind members and on low-quality screens; NN/g recommends extra state cues, Carbon's small toggle and Material 3's optional handle icon add a check, Apple offers on/off marks as an accessibility setting. A drawn tick (same drawing as the checkbox tick, `bg-primary` on the white thumb) is language-free, so nothing extra to translate. No "On"/"Off" words inside or beside the switch (they would add a second, translated label and NN/g warns a single descriptor can be mistaken for the label).
2. **Label at the start, switch at the end in settings rows** (all six products; Apple lists). The brief's `labelPosition="start"` default for settings is right; make it the only layout in settings lists and keep `end` only for an inline single switch.
3. **Off is outlined, not grey-filled.** The products fill the off track grey (Wise, Coinbase Wallet) or nearly hide it (Affirm, Midday). RSSB keeps the brief's `bg-surface` track + `border-strong` edge + `icon-default` thumb (Material 3's unselected style): 5.03:1, and never confusable with disabled (Midday's off and disabled look alike).

Keep: applies at once, `loading` while saving, revert + status message on failure, never inside a form with a Submit button (NN/g, Carbon), `role="switch"`, Space and Enter toggle.

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| States: off / on × default, hover, focus, disabled, loading | `441:14142` (misnamed) | APG, Carbon | **Keep** brief |
| Off: `bg-surface` + `border-strong` + `icon-default` thumb | Primary50 track 1.20:1 | Material 3 outlined off; 3:1 edge | **Keep** brief |
| On: `bg-primary` + `border-primary` edge + white thumb | Primary50 track + Primary thumb | solid brand track + white thumb (Wise, Coinbase Wallet, Carbon) | **Keep** brief |
| No state mark | – | tick in thumb (Carbon small, Material 3) | **Change**: drawn tick in the thumb when on |
| No "On"/"Off" text | brief §7 | NN/g optional; products none | **Keep** none |
| Label left, switch right in settings | `440:34790` (text after switch) | all inspected products | **Keep** brief (`start` default for settings) |
| Track 32×16 / 40×20, thumb inset `space-2` | `440:34794`, `441:14433` | – (visual) | **Keep**; hit area = whole row, ≥ 40 tall (X12) |
| Thumb ring + shadow removed | `440:34795` 0.75px | – | **Keep** removal |
| Applies at once; no Switch in Submit forms | brief §7 | NN/g, Carbon | **Keep** |
| `loading` while saving, revert on failure | brief §3, §7 | – | **Keep** |
| Error state not offered | brief §5 | Carbon none | **Keep** |
| Check circle = status mark, no component | `307:76664` | – | **Keep** brief |

## 5. Open questions answered

1. **Button state tokens on the switch?** Widen the usage notes of `bg-primary-hover`, `bg-primary-disabled` and `text-on-primary-disabled` to "primary-filled controls: Button, checked checkbox and radio, on switch" (the brief's assumption). Evidence: Material 3 drives button, checkbox, radio and switch "on" from the same primary / on-primary roles *(n.r.)*; with the checkbox and radio now solid (README Q2), all three selection controls share the Button's primary state ladder, and look-alike tokens would drift. Keep on-hover (`bg-primary-hover`): it is the same hover feedback the Primary button gives.
2. **Check circle?** A status mark, not a control: `<Icon name="tick-circle" />` with a text label (brief §1a). A selectable card with a filled check is a later component (with the radio-at-end list rows in radio §6). No product among those inspected uses a filled check circle as an input.

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Token usage (widen) | `bg-primary`, `bg-primary-hover`, `bg-primary-disabled`, `text-on-primary`, `text-on-primary-disabled` | "primary-filled controls" (Button, checked checkbox / radio, on switch) |
| Token (keep proposals) | `switch-sm-width` 32, `switch-sm-height` 16, `switch-md-width` 40, `switch-md-height` 20, `border-primary` | |
| Token use | `selection-mark-width` 2 | also the thumb tick stroke |
| Visual add | tick drawn in the thumb when on (`bg-primary` stroke on the white thumb; disabled on: `bg-primary-disabled`) | no new token |
| Prop keep | `size`, `checked`, `onCheckedChange`, `label`, `description`, `labelPosition`, `disabled`, `loading` | |
| Spec rules | settings lists use `labelPosition="start"`; never in a form with Submit; label names the setting, never the state | |
