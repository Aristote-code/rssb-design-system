# D4 Choice and sections: measurements

Measured from the local extracts only (`reference/untitledui/…`, `reference/alignui/…`). Values in px.

## Radio card and checkbox card (CardSelectable `icon`, `price`)

| Part | AlignUI | Untitled UI | RSSB |
|---|---|---|---|
| Card | none in v1.2 | radius 12, 1px edge, padding 16, cards 12 apart (`components-radio-groups/catalogue/01-icon-simple`, `05-radio-button`) | unchanged CardSelectable: radius-lg 12, border-default, padding 16, 12 apart |
| Control without icon | n/a | at the start (05-radio-button, 06-checkbox) | at the start (unchanged) |
| Icon | n/a | 32 square shell, 1px edge, 16 icon, at the start; the control moves to the top end (01-icon-simple, 02-icon-card, 04-payment-icon) | 40 square shell (avatar-40), radius-md, bg-surface + border-default, bulk 20 icon in icon-brand; the control moves to the end. 40/20 instead of 32/16: a bulk icon needs 20 to read two-tone, and 40 matches the row height |
| Icon to words | n/a | 12 (01-icon-simple: shell right 228, text 240) | 12 |
| Price | "Sublabel" inline after the label, lighter (ui-radio 04-with-advanced-label) | "$10/month" inline after the title, regular weight (01-icon-simple) | inline after the label inside the option's name: content-regular text-secondary (caption-regular at sm); text-primary on the selected tint; text-neutral-disabled when disabled |
| Selected | n/a | 2px brand ring | unchanged: bg-primary-subtle fill, 1px border-selected; the shell stays bg-surface |

## Settings list (SwitchGroup)

| Part | AlignUI | Untitled UI | RSSB |
|---|---|---|---|
| Row | switch then label, 8 apart (ui-switch 04-with-advanced-label) | switch then label, rows 36 apart: 20 row + 16 gap, no rule between switches (`components-settings-pages-settings-18`, nodes 230/237/244) | switch then label (DESIGN.md forms rule), rows at least 40 tall stacked with no gap, so labels sit 16 apart; no rule between rows |
| Group name | n/a | section title on the left (settings-18) | Fieldset legend (label style) + hint under it; no "(Optional)" |
| Label first | label then switch at the end (04-with-advanced-label, right column) | n/a | `labelPosition="start"` on the group: full-width rows, switches lined up at the end |

## Form section layout (FormSection)

| Part | Untitled UI | RSSB |
|---|---|---|
| Columns | `lg:grid-cols-[minmax(200px,280px)_minmax(400..480px,512px)]`, 32 apart (`settings-01` node 232, `settings-17` node 100) | `lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]`, space-32 apart: the same 1:2 split with no fixed width |
| Stacked gap | 20 (gap-5) | space-16 (header to fields) |
| Title / description | 14 semibold text-secondary over 14 regular text-tertiary (settings-17 nodes 102/103) | content-bold text-primary over caption-regular text-secondary, 4 apart (as the Card header) |
| Field grid | 2 columns 24 apart, rows 20 (settings-01 node 236) | 1 or 2 columns from sm: space-16 between columns, space-24 between rows |
| Divider | 1px border-secondary with 20 above and below (flex gap-5 + hr) | 1px border-default with space-24 above and below, drawn by every section that follows another |

## Inline-edit card (EditableCard)

| Part | Untitled UI | RSSB |
|---|---|---|
| Header | title 16 semibold, description 14 under it 2 apart, actions at the end (`components-card-headers/catalogue/01-card-header-example` nodes 6/8/9) | the RSSB CardHeader: content-bold title, caption-regular description 4 apart, Edit (tertiary sm, 36) at the end |
| Actions order | Secondary then Primary, 12 apart (card-headers node 9; settings-01 Cancel then Save) | Cancel (secondary) then Save changes (primary), md 40, 8 apart (space-8: between buttons in a group), at the end of the card, 24 under the fields |
| Card | n/a (page section) | Card outline: radius-lg, border-default, padding 24 (16 below sm); body 16 under the header |
