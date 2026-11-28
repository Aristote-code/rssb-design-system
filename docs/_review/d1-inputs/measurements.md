# D1 Inputs: measurements

From the local extracts only. AlignUI: `reference/alignui/ui-input/catalogue/` and `reference/alignui/ui-datepicker/`. Untitled UI: `reference/untitledui/components-inputs/catalogue/`, `reference/untitledui/components-date-pickers/catalogue/` and `reference/untitledui/source/components/application/date-picker/`.

| Part | AlignUI | Untitled UI | RSSB |
|---|---|---|---|
| Field box (all four inputs) | 40 tall, radius 10, ring stroke-soft (`09-password-with-levels.anatomy.json` node 5) | 40 tall (md), radius 8 (`02-default.anatomy.json`) | FieldBox: 36 / 40 / 48, radius-md, border-soft + shadow-control (unchanged, field.tsx) |
| Amount: affix | inline affix "€" before the value, text-soft (`05-inline-affix`, `14-with-select`) | leading text "$" before the value (`10-payment-input`, `09-leading-text`) | currency at the start, text-muted (Input's leadingText colour); figures right-aligned, tabular |
| Phone: country part | compact select segment in the box (`14-with-select`, `15-with-inline-select`) | leading dropdown "US ⌄" inline, no divider, 16 chevron (`07-leading-dropdown.light-1440.png`) | inline "+250 ⌄" button, chevron 16, a bg-muted square inset 4 on hover (FieldAction's pattern), RSSB Select list 4 under the box |
| Password meter | 3 bars, 4 tall, 8 apart, under the box 10 (4 + 6 padding) (nodes 11-17) | none | 3 bars, progress-sm-height (4), space-8 apart, 8 under the box (gap-8 wrapper), plus the strength word at the end (status never colour alone) |
| Password rules | line 12/16 text-sub; rows 8 apart, 16 icon, 6 to text (nodes 18-24) | none | caption-regular (14/20; RSSB has no 12 size) text-muted line; rows space-8 apart; 16 icon, space-8 to text (no 6 on the scale) |
| Rule icons | filled close-circle grey, filled check-circle green | none | close-circle linear icon-default; met: tick-circle bold text-success (bold = active state) |
| Range presets | none in the Range example | left column 152 wide (w-38), padding 12, rows 2 apart, rows px-12 py-8 text-sm medium radius-md, selected bg-secondary; hidden below lg, mobile row of 3 buttons (`date-range-picker.tsx`, `range-calendar.tsx`) | column beside the months from 640 (padding 12, rows 2 apart, px-12 py-8 caption-medium radius-md, selected bg-primary-subtle with aria-pressed), a wrapping row above the month below 640 |
| Month picker | none | none | the calendar panel and header (40) with previous / next year; 12 months, 3 a row, 40 tall, as wide as 7 day cells; selected bg-primary, current month bold with the dot |
| Time input | date input with segments (`17-date-input-with-react-aria`) | date input (`14-date-input`) | typed HH:MM text field with a leading clock icon (16 / 20 / 20, as Input's leadingIcon) |
