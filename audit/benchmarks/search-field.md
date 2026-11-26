# SearchField: UX benchmark

Wave C1. Brief: `audit/briefs/search-field.md` (Eric's Search `2230:697`, field box from Input `374:4251`); shared rules `audit/briefs/README-forms.md`; cross-cutting decisions and README Q3 (in-field actions) in [README-benchmarks-forms.md](README-benchmarks-forms.md).

Method: Mobbin standard search (element "Search Bar", Finance, iOS and web), every screen opened with `mobbin_get_screen_detail`; nothing saved to the account. DS pages read on 2026-11-25.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Melio, web (vendors) | [screen](https://mobbin.com/screens/12d5e3d6-06ee-4b94-920a-eea2006b6b7f) | Outlined search field above the table, value "metro", **× clear and a magnifier both at the end** of the field, a "Filters" button beside it at the same height; the table already shows the one match. |
| 2 | Gusto, web (People table) | [screen](https://mobbin.com/screens/09924485-6a0c-4f11-aa9c-a7dcc769b1b7) | Outlined field with a **leading magnifier** and a specific placeholder "Search onboarding team members", sitting above the table it filters. |
| 3 | PayPal, web (invoices) | [screen](https://mobbin.com/screens/37ced69e-5532-4397-998c-9ef611bd4107) | A "Search by field: Invoice number" select next to a wide outlined search field with a leading magnifier and placeholder "Search"; Filters and Download buttons on the same row. |
| 4 | QuickBooks, web (bank transactions) | [screen](https://mobbin.com/screens/39235868-6e4f-45b6-b027-0f3fbd887022) | Table-toolbar search with placeholder "Search" and a **trailing** magnifier; date and type filters beside it at the same height; a global search in the top bar ("Navigate or search for transactions, contacts, reports, and more"). |
| 5 | Midday, web (transactions) | [screen](https://mobbin.com/screens/11a588ca-d160-4536-9ebd-8825453a515e) | Global "Find anything…" with a ⌘K hint in the header, and a table search "Without receipts this month" with a leading magnifier and a filter icon at the end. |
| 6 | Affirm, iOS (store search) | [screen](https://mobbin.com/screens/02153b5b-90d9-4c9d-b475-bd73bec6e368) | Pill search field with leading magnifier, value "Amazon", **× clear at the end**, and a text "Cancel" outside the field; filter chips and results below. |
| 7 | ANZ Plus, iOS (transaction search) | [screen](https://mobbin.com/screens/04389255-8d61-4da4-b424-43cb343edb33) | Search field with leading magnifier, value "coffee", **filled grey × clear**, "Cancel" outside; first result row "Search for 'coffee'", then suggestions and matching transactions with a total. |
| 8 | Klook, iOS (country sheet) | [screen](https://mobbin.com/screens/d2b5588e-63ff-4bba-8071-c89f6056386f) | A grey-filled search field with leading magnifier and placeholder "Search country/region" at the top of a list sheet (search used to filter a long option list). |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| Carbon Search | https://carbondesignsystem.com/components/search/usage/ | Magnifier "a universal way to indicate search"; the close icon "Appears after the user has actively typed"; Space / Enter on it clears; **Esc clears the field**; searches submit on Enter; sizes 24 / 32 / 40 (default) / 48. |
| Carbon Text input | https://carbondesignsystem.com/components/text-input/usage/ | In-field icon actions are separate from activating the field. |
| GOV.UK Text input | https://design-system.service.gov.uk/components/text-input/ | Visible labels, no placeholder in place of a label (the hidden search label is the exception this brief already justifies with an icon and a specific placeholder plus a screen-reader label). |
| WAI-ARIA landmark `search` *(not re-fetched)* | https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/ | One `search` landmark per distinct search; label it when there are several. |
| Material 3 Search *(not re-fetched)* | https://m3.material.io/components/search/overview | Search bar with leading icon and trailing actions; full-screen search view on phones. |

## 2. Pattern comparison

| Choice | Melio | Gusto | PayPal | QuickBooks | Midday | Affirm | ANZ Plus | Klook | Carbon | Brief |
|---|---|---|---|---|---|---|---|---|---|---|
| Magnifier | end | start | start | end | start | start | start | start | start | start (`search-normal`) |
| Clear | × at end, with value | – | – | – | – | × at end | filled × | – | after typing; Esc clears | `close-circle` with value |
| Visible label | no | no | no | no | no | no | no | no | no | no (`hideLabel` default) |
| Placeholder | – | specific | "Search" | "Search" | specific | – | – | specific | yes | specific ("Member ID or name") |
| Box | outlined | outlined | outlined | outlined | outlined | grey pill | white pill | grey fill | grey / fluid | outlined field box |
| Submit button visible | no | no | no | no | no | no | no | no | Enter submits | product adds one when needed |
| Cancel outside | – | – | – | – | – | **Cancel** | **Cancel** | sheet × | – | – |
| Next to filters at same height | yes | – | yes | yes | yes | chips below | – | – | consistent sizes | Button same `size` |

## 3. Recommendation

The brief matches the dominant pattern: leading magnifier, specific placeholder, hidden but present label, clear inside the field once there is a value, Esc clears, Enter searches, same height as neighbouring filter buttons. Refinements:

1. **Clear button follows README Q3**: hit area as tall as the box (not 24×24), `close-circle` at `icon-16` / `icon-20`, `icon-strong`, `aria-label` "Clear search"; only shown with a value (Carbon, Melio, Affirm, ANZ Plus).
2. **Magnifier at the start, decorative** (Gusto, PayPal, Midday, Affirm, ANZ, Klook, Carbon). When search runs on submit, the action is a separate RSSB Button ("Search") beside the field at the same `size`, not a magnifier icon button inside the field (QuickBooks' and Melio's trailing magnifier blurs "icon" and "button").
3. **Specific placeholders** naming what can be searched ("Member ID or name"), as Gusto and Midday do; the brief's examples already follow this. A bare "Search" (PayPal, QuickBooks) says nothing about what matches.
4. **Results status** in a polite `role="status"` region ("12 members found"), debounced 300ms when searching as the person types (keep brief). ANZ's "Search for 'coffee'" row and suggestions are Combobox behaviour (§5).
5. **Mobile full-screen search with "Cancel"** (Affirm, ANZ) is a page pattern built from SearchField + a ghost Button "Cancel"; no extra prop.
6. **Field box and sizes** as Input (X7, X8); in table toolbars `sm` beside `sm` buttons.

## 4. Figma vs best practice → decision

| UX choice (brief) | Figma origin | Best practice | Decision |
|---|---|---|---|
| Field look = Input box (`bg-surface`, `border-strong`) | Eric `#F5F5F5`, no border, 1.09:1 | 3:1 edge; Melio, Gusto, PayPal, QuickBooks outlined | **Keep** brief |
| Leading `search-normal`, decorative | Solar magnifier `2228:1689` | Carbon, most products | **Keep** |
| Clear `close-circle` when there is a value, 24×24 hit area | Solar close-circle `2230:713` | Carbon (after typing), Material 48dp target | **Change**: hit area = box height (README Q3) |
| Esc clears, Enter searches, focus back to input after clear | brief §7 | Carbon | **Keep** |
| Hide the browser's own cancel button | brief §7 | one clear control | **Keep** |
| `hideLabel` default true with a specific translated label | brief §2 | icon + specific placeholder + SR label | **Keep** |
| `<search>` landmark, `landmark={false}` inside other landmarks | brief §2 | APG landmarks | **Keep** |
| Search Button outside the field, same size | brief §2 | Carbon consistent sizes; PayPal / QuickBooks rows | **Keep**; never a magnifier button inside |
| Results count in `role="status"`, 300ms debounce | brief §7 | – | **Keep** |
| Heights 36 / 40 / 48 | Eric 42 | Carbon 32 / 40 / 48 | **Keep** |
| "(required)"/"(optional)" marker | – | not for search | **Keep** none (README Q1 exception) |

## 5. Open questions answered

1. **Search-as-you-type suggestions (member lookup by name)?** Yes, needed for the employer portal and for long option lists, but as the separate APG **Combobox** component (shared with Select Q1), not a SearchField mode. Evidence: ANZ Plus shows the pattern (a "Search for '…'" row, suggestions, then results), Klook filters a long list from a search field; APG models it as a combobox with a listbox popup, which needs its own keyboard and announcement rules. Until it exists, SearchField filters a visible list or table and reports the count.

## 6. Token and spec implications

| Kind | Item | Change |
|---|---|---|
| Token | none new | clear action uses `control-*-height` − 2 × `border-width` for its square (as Input) |
| Prop keep | `size`, `label`, `hideLabel`, `placeholder`, `value`, `defaultValue`, `onValueChange`, `onSearch`, `onClear`, `clearLabel`, `landmark`, `disabled`, `description`, `error` | |
| Spec rules | placeholder names what can be searched; a submit Button sits outside the field at the same size; no magnifier button inside | |
| Gap (later wave) | Combobox (suggestions, searchable select) | |
