# Date picker measurements (AlignUI | Untitled | RSSB)

Sources: `reference/alignui/ui-datepicker/catalogue/01-overview.anatomy.json`, `02-popover.open-1440.png`, `04-range.open-1440.png`, `reference/alignui/source/.../components/ui/datepicker.tsx`; `reference/untitledui/components-date-pickers/catalogue/05-calendar.anatomy.json`, `05-calendar.light-1440.png`, `08-range-calendar-card.light-1440.png`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Trigger | Button (neutral stroke) with the date | Button with calendar icon + date (36) | Field box with typed DD/MM/YYYY + calendar FieldAction (36/40/48) |
| Panel | popover, padding 20, radius 16 | popover/card, padding 20-24, radius 12, shadow | popover surface: padding 16, radius-lg (12), shadow-float, border-default |
| Grid width | 328 (40 cells, 8 gap) | 280 (40 cells, 0 gap) | 280 (40 cells, 0 gap) |
| Day cell | 40 x 40, radius 8, 14/500 | 40 x 40, radius full, 14/500 | 40 x 40, radius-md (8), caption-medium (14/500) |
| Weekday header | 40, 14/500 soft, uppercase | 40 x 42, 14/500 | 40, caption-regular text-muted, sentence case ("Mo") |
| Month header | 36 tall, bg-weak bar, nav compact buttons inside | 32 nav buttons either side of 14/600 month | 40 row: ghost sm icon Buttons (36) either side, caption-bold month |
| Today | none | bg + 5px dot under number | caption-bold + 4px bg-primary dot |
| Selected | bg-primary, white | bg-brand, white, round | bg-primary, text-on-primary |
| Range band | primary-alpha-10 band | bg-active band, round ends | bg-primary-subtle band, radius-md ends |
| Outside days | faded (disabled-300) | faded in single, hidden in two-month | hidden (empty cells) |
| Footer | none | "Today" button beside the date input | "Today" (Button outline sm, as Untitled) |
| Range months | 2 side by side | 2 side by side | 2 from 640, 1 below |
