# T13c measurements: Checkbox, Radio, Fieldset legend (worker A)

All reference numbers come from the local extracts in `reference/` (no live site was opened for these numbers). Paths are relative to `reference/`. Copies of the compared shots are in `reference/` beside this file.

Sources:
- AU-CB: `alignui/ui-checkbox/catalogue/03-with-label.anatomy.json`, `04-with-advanced-label.anatomy.json`, `catalogue/source/checkbox.tsx.txt`
- AU-RD: `alignui/ui-radio/catalogue/03-with-label.anatomy.json`, `04-with-advanced-label.anatomy.json`
- AU-LB: `alignui/ui-label/catalogue/01-overview.anatomy.json`; AU-HT: `alignui/ui-hint/catalogue/01-overview.anatomy.json`
- UN-CB: `untitledui/components-checkboxes/catalogue/06-sizes.anatomy.json`, `04-with-label-and-hint.*`, `install/components/base/checkbox/checkbox.tsx.txt`
- UN-RD: `untitledui/components-radio-buttons/catalogue/06-sizes.anatomy.json`, `03-with-label-and-hint.*`, `install/components/base/radio-buttons/radio-buttons.tsx.txt`
- UN-RG: `untitledui/components-radio-groups/catalogue/05-radio-button.*`, `06-checkbox.*` (Pro: screenshots and anatomy only)
- UN-SEC: `untitledui/components-drawers/catalogue/16-notification-settings-checkbox-menu.anatomy.json` (a section heading over a group of checkboxes; the closest thing either site has to a legend)
- UN-MOD: `untitledui/components-modals/catalogue/11-checkboxes.anatomy.json`
- RSSB: rendered on the T13c-A dev server (`/components/checkbox/fixtures`, `/components/radio/fixtures`, `/components/field/fixtures`) and checked by `checkbox.test.mjs`, `radio.test.mjs`, `field.test.mjs`.

## Checkbox and Radio

| Measure | AlignUI v1.2 | Untitled UI | RSSB before | RSSB after |
|---|---|---|---|---|
| Control size | one size: 20 hit area, drawn box/circle 16 inset 2 (AU-CB svgParts rect 16 x 16; AU-RD circle 16) | sm 16, md 20 (UN-CB node 5 / 14; UN-RD node 6) | sm 16, md 20 | unchanged: sm 16, md 20 (matches Untitled) |
| Box radius | 4 (source) | sm 4, md 6 (UN-CB `rounded` / `rounded-md`) | radius-sm | unchanged |
| Radio dot | 6 at 16 (AU-RD) | sm 6, md 8 (UN-RD node 7, source `size-2`) | sm 6, md 10 | unchanged (md 10: the border-width + space-4 inset; no clear mismatch, reported) |
| Control top offset | centred on a 20 line | `mt-0.5` = 2 (UN-CB node 5 marginTop 2px) | 2 | unchanged: 2 |
| Control to label gap | 8 from the hit area, 10 from the drawn box (AU-CB node 2 gap 8) | sm 8, md 12 (UN-CB node 2 / 11 gap) | sm 8, md 12 | unchanged: sm 8, md 12 |
| Label | 14/20 regular, `text-strong-950` #171717 (AU-CB node 5); radio 14/20 medium #5C5C5C (AU-RD node 5) | sm 14/20 medium, md 16/24 medium, `text-secondary` #404040 (UN-CB node 9 / 18) | sm caption-medium 14/20, md content-accent 16/24, text-primary | unchanged |
| Description | 12/16 regular, `text-sub-600` #5C5C5C (AU-CB node 24) | sm 14/20, md 16/24, regular, `text-tertiary` #525252 (UN-CB node 10 / 19) | caption-regular 14/20, **text-secondary** | caption-regular 14/20, **text-muted** (the hint's colour) |
| Label to description | 4 (`mt-1`, AU-CB node 24 marginTop 4) | sm 0, md 2 (UN-CB node 17 gap 2; sm wrapper no gap) | checkbox 0, **radio 4** | **sm 0, md 2** on both (Untitled, whose sizes RSSB already follows) |
| Space between options | checkbox 12 (AU-CB node 1 gap 12), radio 20 (AU-RD marginTop 20) | radio group 16 (UN-RD node 2 gap 16, source `gap-4`); 12 in context (UN-MOD, UN-SEC label pitch 52 - 40) | rows at least 40 tall, so 16 between md labels, 20 between sm labels | unchanged: 16 at md (= Untitled); 20 at sm (kept: see decisions) |
| Exclusive "None of these" | not shown | not shown | the word "or" on its own 24 line above the option | **just the last option**, no word, no divider (no reference shows one) |
| Card options | none | bordered cards: padding 16, radius 12, 12 apart, selected 2px brand edge (UN-RG) | none | none (not in scope; listed as a possible later addition) |
| Checked | brand fill, white tick (AU-CB 04 svgParts) | brand fill + ring, white tick 12/14 (UN-CB source) | bg-primary, white tick, border-selection-on edge | unchanged |
| Indeterminate | not shown | brand fill, white dash (UN-CB source) | bg-primary, white bar | unchanged |
| Disabled | grey fill, no edge (AU-CB 02) | opacity 50% on the box, tertiary fill (UN-CB source) | bg-subtle + border-strong-disabled; label and description text-neutral-disabled | box and label unchanged; **description stays text-muted** (see decisions) |
| Focus | box edge turns brand, no ring (AU-CB 03 `states` focusVisible: svg0 fill to rgb(51,92,255)) | 2px solid ring, 2px offset (UN-CB 03 `states` node 4) | 2px border-focus ring, 2px offset | unchanged |

## Group legend and Fieldset

| Measure | AlignUI v1.2 | Untitled UI | RSSB before | RSSB after |
|---|---|---|---|---|
| Field label | 14/20 medium #171717, "(Optional)" 14/20 regular #5C5C5C (AU-LB nodes 1, 3) | 14/20 medium text-secondary (T13a) | caption-medium 14/20 text-secondary | unchanged |
| Legend of a set of options | no group label in the examples | no group label in the free examples (radio group is `aria-label` only, UN-RD source) | caption-medium text-secondary (the FieldLabel) | unchanged, now explicit: `legendStyle="label"` set by CheckboxGroup and RadioGroup |
| Legend to first option | n/a | section heading block to first option 16 (UN-SEC nodes 18 to 20: 142 to 158) | 8 + the row's 8 = 16 at md (18 at sm) | unchanged |
| Legend over labelled fields ("Next of kin", "Date of birth") | n/a | section heading 14/20 **semibold 600 #171717**, over option labels 14/20 medium #404040 (UN-SEC node 17 vs 27) | caption-medium text-secondary, **identical to the labels under it** | **caption-bold 14/20 text-primary** (DM Sans has no 600; 700 is the next weight), labels under it stay caption-medium text-secondary |
| Legend over labelled fields to the first field | n/a | 16 (UN-SEC, heading block to first item) | 8 | **16** |
| Message under the group | hint 12/16 regular #5C5C5C with icon (AU-HT) | hint under the field (T13a) | 8 under the controls | unchanged: 8 |
| Required group, screen readers | n/a (required asterisk in the label, AU-LB node 2) | asterisk | no signal on a checkbox group (radios carry native required) | CheckboxGroup legend ends with a visually hidden " (Required)" (`FieldText.required`); RadioGroup unchanged (native required on every radio) |

## Decisions

- **Description colour text-muted, size caption-regular at both sizes.** The brief fixes text-muted (the hint's colour). Size: Untitled grows the description to 16 at md; AlignUI keeps it a step below the label. RSSB keeps caption-regular under the 16 md label, so the description stays quieter than the label and matches the hint under the group.
- **Label to description 0 / 2.** RSSB's sizes already match Untitled's (16 box + 14 label, 20 box + 16 label), so the label-to-description space follows Untitled too. Checkbox and Radio now agree (the radio had 4, the checkbox 0).
- **Rows stay at least 40 tall.** The 40 target (control-md-height, size parity with an md Button) is an accessibility decision kept from T7. At md it gives 16 between options, Untitled's radio-group gap. At sm it gives 20 between 20-line labels, more than Untitled's 12 to 16; shrinking sm rows to 36 would match better but breaks the 40 target and size parity, so it is reported, not changed.
- **Exclusive option: nothing before it.** Neither reference shows a "none" option with a divider or a word, so per the brief nothing is drawn. `FieldText.or` is removed (nothing else used it).
- **Legend over labelled fields: one weight step, same size.** Untitled's section heading over grouped options is the same 14/20 as the labels, heavier and darker. RSSB maps it to caption-bold text-primary. A larger size (content-accent 16) was rejected: it would outrank the 16 md option labels in a CheckboxGroup and compete with card titles (`content-bold`).
- **Required checkbox group: visually hidden "(Required)" in the legend.** `aria-required` is not allowed on role group (fieldset), and `required` on each checkbox would mean every box must be ticked. A hidden word in the legend is the standard technique and names the group "Which benefits are you applying for? (Required)". Written in parentheses to pair with the visible "(Optional)" for translators. RadioGroup keeps native `required` on the radios, which screen readers already announce, so it gets no hidden word (no double announcement).
- **A disabled option's description does not fade.** It is where the reason goes ("Add an Airtel number to your profile to use it"), like the hint under a disabled field, which also stays text-muted. In light text-muted and text-neutral-disabled are the same grey (neutral-500), so `npm run check:contrast`'s disabled-fade rule (disabled contrast below enabled) fails if the description keeps an `fgDisabled`; the description entry has no disabled colour now. The label still fades.

---

# T13c measurements: Switch and Dropdown menu (worker B)

All reference numbers come from the local extracts in `reference/` (paths relative to it). Copies of the compared shots are in `reference/` beside this file (`switch-*`, `dropdown-*`). Before the "local extracts only" rule reached worker B, it had opened alignui.com and untitledui.com read-only; those captures were deleted and every number below was re-taken from the extracts.

Sources:
- AU-SW: `alignui/ui-switch/catalogue/03-with-label.anatomy.json`, `04-with-advanced-label.anatomy.json` and `.tsx.txt`, `catalogue/source/switch.tsx.txt`
- UN-TG: `untitledui/components-toggles/catalogue/06-sizes.anatomy.json`, `04-with-label-and-hint.anatomy.json`, `install/components/base/toggle/toggle.tsx.txt`
- AU-DD: `alignui/ui-dropdown/catalogue/01-overview.anatomy.json` (`open.overlay`), `catalogue/source/dropdown.tsx.txt`
- UN-DD: `untitledui/components-dropdowns/catalogue/03-button-advanced.anatomy.json`, `14-account-card-md.anatomy.json` (`open.overlay`) and `.tsx.txt`, `install/components/base/dropdown/dropdown.tsx.txt`
- RSSB: rendered on the T13c-B dev server (`/components/switch/fixtures`, `/components/dropdown-menu/fixtures`), checked by `switch.test.mjs` and `dropdown-menu.test.mjs`.

## Switch

| Measure | AlignUI v1.2 | Untitled UI | RSSB before | RSSB after |
|---|---|---|---|---|
| Track | one size: 32 x 20 button, drawn track 28 x 16, thumb 12 (AU-SW nodes 3-5) | sm 36 x 20 thumb 16, md 44 x 24 thumb 20 (UN-TG nodes 5-6 / 13-14) | sm 32 x 16, md 40 x 20, thumb track - 4 | unchanged (sm is 4 shorter than both references: reported, no token change) |
| Side | switch first, label after (03); 04 also shows label first, switch at the end | switch always first (toggle.tsx has no position option) | label first, switch at the end (`labelPosition="start"` default) | **switch first** (`labelPosition="end"` default); "start" kept for full-width settings rows |
| Alignment | top-aligned (`items-start` in 04, same y for switch and label) | `items-start` | switch on the label's first line (mt-2) | unchanged |
| Switch to label | 8 (AU-SW childGaps 8) | sm 8, md 12 (UN-TG node 2 / 10 gap) | sm 8, md 12 | unchanged |
| Label | 14/20 regular, #171717 (AU-SW node 6) | sm 14/20 medium, md 16/24 medium, #404040 (UN-TG nodes 8 / 16) | sm caption-medium 14/20, md content-accent 16/24, text-primary | unchanged |
| Description | 12/16 regular, #5C5C5C (AU-SW 04 node 27) | sm 14/20, md 16/24 regular, #525252 (UN-TG nodes 9 / 17) | caption-regular 14/20, **text-secondary**; text-neutral-disabled when disabled | caption-regular 14/20, **text-muted** in every state (it carries the reason on a disabled switch) |
| Label to description | 4 (AU-SW 04: label 176-196, description 200) | sm 0, md 2 (`gap-0.5`, UN-TG node 15 / 16 / 17) | 4 | **sm 0, md 2** (Untitled; same as worker A's Checkbox and Radio) |
| Between switches | 12 between 20-tall rows (AU-SW 03 y 70, 102, 134, 166) | no list example | rows at least 40 tall, plus `py-8` list items and a `border-default` rule between them in the examples | rows at least 40 tall stacked with no rule and no gap: 16 between md labels, 20 between sm labels |
| State words | none | none | none in the component | none; test asserts the row prints only label and description |
| Off look | filled grey track #EBEBEB, no edge (AU-SW node 4) | filled #F5F5F5 track, 0.5px #E5E5E5 inset ring (UN-TG node 5) | bg-surface with a border-strong edge (3:1) | unchanged (the 3:1 edge is RSSB's accessibility rule) |
| On mark | dot in the thumb (source `before:` mask) | plain thumb | tick in the thumb | unchanged (non-colour cue) |
| Focus | track fill darkens only (AU-SW `.states` focusVisible: bg 235 -> 209) | `outline-2 outline-offset-2` around the track (toggle.tsx) | 2px border-focus ring, 2px off the track | unchanged (as Untitled) |
| Disabled | lighter track, smaller grey thumb (AU-SW node 14-15) | `opacity-50` | faded tokens, tick kept | unchanged |

## Dropdown menu

| Measure | AlignUI v1.2 | Untitled UI | RSSB before | RSSB after |
|---|---|---|---|---|
| Panel | 300 wide, padding 8, radius 16, 1px ring, gap 4 between items (AU-DD node 1) | 240-248 wide (`w-62`), padding 4 0, radius 8, ring + shadow-lg (UN-DD popover) | min 192 / max 320, padding 4, radius-md 8, border-default, shadow-float, max-h 352 | unchanged |
| Item height | 36 (AU-DD node 11) | 38 row = 36 item in a 1px / 6px inset (UN-DD 03) | at least 40 (48 touch) | unchanged: at least 40 (48 touch); the 4 over the references is RSSB's minimum target (`control-md-height` note) |
| Text inset | 8 item + 8 panel = 16 | 10 item + 6 inset = 16 | 12 item + 4 panel = 16 | unchanged: 16 |
| Label | 14/20 regular #171717 | 14/20 semibold #404040 | content-accent 16/24 medium | **caption-medium 14/20 medium** |
| Leading icon | 20, #5C5C5C, 8 to the label (AU-DD node 12) | 16, #A1A1A1, `mr-2` 8 (UN-DD 03) | 20 (icon-20), 8 to the label | **16 linear (icon-16)**, 8 to the label, centred on the first line |
| Row alignment | `items-center` | `items-center` | `items-start` (content at the top of the 40) | row centred in its height, icon on the label's first line (`flex-wrap content-center items-start`) |
| Description | 12/16 #5C5C5C 4 under (account header, AU-DD node 9) | 14/20 regular 0 under (account header, UN-DD 14) | caption-regular text-muted, 2 under | caption-regular text-muted, 0 under |
| Shortcut / trailing | none in v1.2 | 12/18 medium #737373, `pr-1` at the end (UN-DD 03) | caption-regular text-muted, end of row, 2 down | caption-regular text-muted, end of row (12 from the item edge) |
| Group heading | `px-2 py-1` 12/16 uppercase, soft-400 (dropdown.tsx) | 12/18 semibold brand colour, `px-4 pt-1.5 pb-0.5` (UN-DD 14 header) | caption-bold text-muted, `px-12 py-8` | caption-bold text-muted, **`pt-8 pb-4`**: 16 from the edge like the icons, 4 above its first item (no uppercase: translations) |
| Separator | 1px line in a 4 box, gap 4 each side | 1px #E5E5E5, `my-1`, full width | 1px border-default, full width, my-4 | unchanged |
| Check / radio items | Figma only; the v1.2 example embeds a Switch at the end of the row | check 16 at the **start** (slot kept invisible when unchecked) on items without icon; at the end on items with one (dropdown.tsx l.101-117) | tick-circle 20 at the **end** of the row | **tick-circle 16 in the leading slot**, slot kept when unchecked, so labels line up with icon items |
| Destructive | no style | not red (03 "Delete" in the default colour) | text-error, trash icon, bg-error-subtle highlight, last after a separator | unchanged (DESIGN.md: red only for deleting) |
| Highlight | bg-weak-50 grey, text unchanged | grey `bg-primary_hover`, text darker; keyboard adds `outline-2 -outline-offset-2` | bg-primary-subtle + text-link; keyboard adds the ring inset | unchanged (the token notes name bg-primary-subtle and text-link for the highlighted menu item) |
| Disabled | text-disabled-300 | `opacity-50` | text-neutral-disabled | unchanged |
| Max height | none (overflow hidden) | none (`overflow-auto`) | menu-max-height 352, then scrolls | unchanged |
