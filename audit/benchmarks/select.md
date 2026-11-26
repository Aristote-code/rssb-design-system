# Select: UX benchmark

Wave C1. Brief: `audit/briefs/select.md` (trigger = canonical Input `374:4251` with `Show Dropdown`; list = Sandra's `301:54877` + menu item `375:2961`); shared rules `audit/briefs/README-forms.md`; cross-cutting X1–X12 in [README-benchmarks-forms.md](README-benchmarks-forms.md).

Method: Mobbin standard search, every screen opened with `mobbin_get_screen_detail`; nothing saved to the account. DS pages read on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Marcus by Goldman Sachs, iOS | [screen](https://mobbin.com/screens/85e71c1c-c8fc-4d1e-9e2f-80c57cbfefbb) | "Relationship" select in exactly the same outlined box as the text fields, label above, value "Sibling", blue chevron at the end. |
| 2 | Quo, web (billing) | [screen](https://mobbin.com/screens/cabe1a49-ba24-452b-908d-2351c723ee3f) | "Country" select, label above, placeholder "Select...", small chevron; same box as the inputs. |
| 3 | Square, web (KYC form) | [screen](https://mobbin.com/screens/2d04b11c-f3d4-4937-a056-1e1898bec97d) | "State" select with the label inside the box above the value "California" and a chevron; sits beside "Zip Code" at the same height. |
| 4 | Klook, iOS (licence country) | [screen](https://mobbin.com/screens/d2b5588e-63ff-4bba-8071-c89f6056386f) | On a phone the options open in a **bottom sheet** titled "License issued in", with a close ×, a **search field** at the top and a long plain list of countries; no selected mark visible. |
| 5 | Oportun, iOS (goal details) | [screen](https://mobbin.com/screens/0358239f-9f3b-4981-836b-253ec83787a8) | Trigger "Select goal frequency \*" (asterisk in the placeholder) opens a **bottom sheet of radios** with a title, a one-line explanation and a "Save frequency" button. |
| 6 | Mintlify, web (onboarding) | [screen](https://mobbin.com/screens/3849ff10-8353-44f8-bb7c-12bb628c42ee) | Custom list under the trigger: options with icon, title, "Default" tag and a description line; the selected option has a light grey fill and a **trailing green check**. |
| 7 | Quicken, web (add account dialog) | [screen](https://mobbin.com/screens/178617ec-afdb-4062-866e-fbff305f278a) | Grey-filled "Account Type" trigger opening a cascading menu (category → sub-list); the highlighted row has a light indigo tint; the list overlaps the dialog edge. |
| 8 | Coinbase, iOS (recipient details) | [screen](https://mobbin.com/screens/06fa1aaa-d21d-4c18-a1b7-a2ea2eb03ac6) | "Country of residence" select empty (no placeholder text) with only a chevron: the empty trigger gives no hint of what to do. |
| 9 | Airwallex, iOS (business details) | [screen](https://mobbin.com/screens/0b1319fe-9c20-4381-9f77-4ee65abb7726) | "Entity type" select ("Sole proprietorship") in a grey-filled box; directly below, a Yes / No question uses **radios**, not a select. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Select | https://design-system.service.gov.uk/components/select/ | Select "should only be used as a last resort in public-facing services"; "User research has shown that some users struggle with selects" (closing it, typing into it, telling focused from selected, pinch-zoom on small screens, discovering it scrolls); reduce options first; radios for small sets; checkboxes for several choices; no pre-selection for questions. GOV.UK's select is the native element. |
| Carbon Select | https://carbondesignsystem.com/components/select/usage/ | "The select list appearance will be determined by the browser being used" (native); Select for choosing one value in a form, Dropdown for actions / filtering; "not to use a select if there are fewer than three options" (use radios). |
| Primer Select | https://primer.style/product/components/select/ | "Select is for choosing a single option from a dropdown menu of predefined choices"; `Select.Option`, `Select.OptGroup` (option / optgroup children). |
| Polaris Select *(not re-fetched; page moved)* | https://polaris-react.shopify.com/components/selection-and-input/select | Built on the native `<select>`; custom lists are a separate Combobox / Autocomplete. |
| WAI-ARIA APG Select-only combobox | https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/ | Full keyboard model for a custom select; describes itself as "functionally similar" to a native `select`; APG favours semantic HTML where possible. |

## 2. Pattern comparison

| Choice | Marcus | Quo | Square | Klook | Oportun | Mintlify | Quicken | GOV.UK | Carbon | Brief |
|---|---|---|---|---|---|---|---|---|---|---|
| Trigger look | same box as inputs | same box | same box | – | outlined, floating | outlined | grey fill | native, input-like | native, input-like | same box as Input |
| Placeholder | – (filled) | "Select..." | – | – | "Select goal frequency \*" | – | "Account Type" | first option text | – | "Select a district" |
| Chevron | yes | yes | yes | – | triangle | yes | triangle | native | yes | `chevron-down` |
| List on phone | not shown | – | – | **bottom sheet + search** | **bottom sheet of radios** | – | – | OS picker | OS | custom popover |
| List on desktop | – | browser | – | – | – | custom popover | custom cascade | browser list | browser list | custom popover |
| Selected mark | – | – | – | none | radio dot | trailing check | – | native | native | trailing `tick-circle` |
| Option description | – | – | – | – | – | yes | – | no | no | yes (`description`) |
| Search in list | – | – | – | yes (long list) | – | – | – | no (use autocomplete) | no (Combo box) | open question |
| Short sets | – | – | – | – | radios in sheet | 2 options in a select | – | radios | radios under 3 | select |

## 3. Recommendation

**Build `Select` on the native `<select>`, styled as the RSSB field box. Use radios for short lists and a future Combobox for long searchable ones.**

Evidence:
- GOV.UK research: people struggle with selects at all, and most struggles come from custom behaviour and small screens; GOV.UK, Carbon Select, Primer Select and Polaris Select all wrap the native element and keep custom lists as separate components (Carbon Dropdown / Combo box, Polaris Combobox).
- On a phone the native element opens the operating system's own picker (wheel on iOS, full-screen list on Android): large targets, type-to-select, screen-reader and switch-access support, no positioning bugs, and it works on low-end Android phones and slow connections with no JavaScript. RSSB's members are "many on mobile, varied digital literacy". A custom popover list on a 360px phone is exactly what Klook and Oportun avoid by building their own bottom sheets; RSSB has no sheet-based picker today, and the native picker gives that behaviour for free.
- It posts with the form, autofills (`autocomplete="address-level2"` etc.) and needs no hidden input.

What changes from the brief:
1. **Trigger** = the field box (X7) with the native `<select>` inside, `appearance: none`, the `chevron-down` icon drawn at the end (`icon-16` / `icon-20`, `icon-default`), `aria-hidden`. Same sizes 36 / 40 / 48; `lg` on mobile forms (X8).
2. **List** = the browser's / OS's. The custom `listbox`, highlighted / selected option colours, `tick-circle` mark, option descriptions, option icons, separators and `menu-max-height` do not apply to Select.
3. **Placeholder** = a first `<option value="" disabled>` with "Select a district" (translated); it is never a valid answer and the empty value fails `required` (Coinbase's blank trigger shows why a prompt is needed). No pre-selection for questions (GOV.UK); a sensible default is fine for settings (Language).
4. **Groups** = `<optgroup label>`.
5. **When to use** (in the spec): 2 options → radios (Carbon: under three never a select); 3–7 options a person should compare → radios (Airwallex, Oportun put short sets in radios); 8+ known, scannable options (30 districts, months, banks) → Select; hundreds of options or options people search for (416 sectors, health facilities, member names) → Combobox (future component, see §5). Several choices → checkboxes.
6. **Error, hint, label order, markers** as Input (X2–X5).

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| Select = Input with `Show Dropdown` + hidden menu in every Input | `374:4251`, `374:4387` | own component (all DS) | **Keep** brief (own component) |
| Trigger looks like the Input box | `374:4362` | Marcus, Quo, Square, GOV.UK, Carbon | **Keep** |
| Custom listbox popover (Radix Select, APG select-only combobox) | `301:54877` | native `<select>` (GOV.UK, Carbon, Primer, Polaris); OS picker on phones | **Change**: native `<select>` styled as the field |
| Option rows 40, highlight `bg-primary-subtle` + `text-link`, trailing `tick-circle` | `375:2961` | OS-rendered list | **Change**: not applicable to Select (rows stay for DropdownMenu) |
| `SelectItem.description`, `leadingIcon` per option | `375:2969`, `375:2963` | native options are text only; rich options = radios (cards) or a Combobox | **Change**: dropped from Select |
| `SelectGroup` / `SelectLabel` / `SelectSeparator` | brief | `<optgroup>` | **Change**: `optgroup` only; no separator |
| Placeholder "Select a district" | brief §8 | disabled empty first option | **Keep** wording, native mechanism |
| Chevron rotates while open | brief §2 | native list has no open state in the page | **Change**: no rotation |
| `Arrow_Square_Down` vuesax icon | `374:4378` | Iconsax `chevron-down` | **Keep** brief's change |
| Inline "RW" country mini-select inside the Input | `374:4366` | free-format phone field (input §5.3) | **Keep** brief (dropped) |
| Hidden search row | `301:54741` | Combobox, separate component | **Keep** out of Select |
| Multi-select rows with checkboxes | `295:14015` | checkbox group | **Keep** out of Select |
| Read-only Select not offered | brief §5 | show text, or read-only Input (no fill) | **Keep** |
| Options in expected order; long neutral lists alphabetical | brief §8 | GOV.UK: alphabetical default, frequency with caution | **Keep** |

## 5. Open questions answered

1. **Searchable select (combobox)?** Yes, as a separate component in a later wave, not as a Select mode. Needed for lists people cannot scan: 416 sectors, health facilities, and member lookup by name (shared with SearchField Q1). Pattern: APG **Combobox** with list autocomplete (editable), filtering as the person types, results announced politely; on phones it opens full-screen or in a sheet with the search field at the top (Klook). Until it exists, split long lists with a first question (district → sector), which GOV.UK recommends anyway ("ask questions that narrow the choices").
2. **Multi-select?** No. Up to about 7 options: a checkbox group (GOV.UK: checkboxes are "almost always better" for several choices). Larger sets: the future Combobox in multiple mode. Several dependants are picked with checkboxes, one row per dependant.
3. **Native `<select>` mode?** Native is the Select, on every device (§3). There is no custom mode; a rich custom list is a different component (radios as cards, or the Combobox).

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Token | `menu-max-height`, `menu-min-width`, `menu-max-width` | used by DropdownMenu only, not Select |
| Token usage | `bg-primary-subtle`, `text-link` | drop "selected / highlighted Select option" from the planned widening (still needed by DropdownMenu highlight) |
| Prop remove | `SelectItem.description`, `SelectItem.leadingIcon`, `SelectSeparator` | native options only |
| Prop change | `SelectItem` → renders `<option>`; `SelectGroup` → `<optgroup label>` | |
| Prop keep | `size`, `label`, `hideLabel`, `placeholder`, `description`, `error`, `required`, `disabled`, `value`, `defaultValue`, `onValueChange`, `name`, `leadingIcon` (trigger only), `autoComplete` | |
| Dependency | drop `@radix-ui/react-select` | none needed |
| Spec rule | "2 options or 3–7 to compare → RadioGroup; 8+ → Select; hundreds / searched → Combobox (gap)" | add to `specs/select.md` when written |
