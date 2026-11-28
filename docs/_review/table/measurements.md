# Table measurements (AlignUI | Untitled | RSSB)

Sources: `reference/untitledui/components-tables/catalogue/01-table-example.{anatomy.json,light-1440.png}`, `02-table-small-size-example.*`; `reference/alignui/ui-data-table/screenshots/sections/01-base-componentsdata-tabledata-table-is-a-desktop.png`.

| Part | AlignUI v1.2 | Untitled UI | RSSB |
|---|---|---|---|
| Frame | none (rows on the page), header row rounded bg-weak | `rounded-xl` 12, `ring-1 ring-secondary`, `shadow-xs` | `radius-lg`, `border-default`, no shadow |
| Toolbar | not in the table | `px-6 py-5` (24/20), title text-md semibold + count badge, border-b | padding 16, border-b `border-default`; title `feature-bold` |
| Header row | 36, bg-weak-50, label 14/20 regular sub-600, sort chevrons | `h-11` (44), `bg-secondary`, `text-xs` semibold quaternary, sort chevron-selector | as tall as body rows (56 / 44), `bg-subtle`, `caption-bold` `text-secondary`; sort / arrow-up / arrow-down 16 |
| Body row | ~62 (two-line cells), divider stroke-soft | `h-18` (72), `px-6 py-2`, divider border-secondary, hover bg-secondary | min 56 comfortable (`px-16 py-8`), min 44 compact (`px-12 py-4`); divider `border-default`; hover `bg-subtle` |
| Cell text | 14/20 medium strong-950, secondary 12/16 sub-600 | `text-sm` tertiary, name medium primary | `caption-regular` `text-primary`; second line `text-muted` |
| Checkbox column | 16 box, first column | `size-5` (20) box, `pl-6`, w-11 | Checkbox `sm` (16 box, 40 hit area), column shrinks to it |
| Row actions | icon | trash + pencil icon buttons, 20 icons | one ghost Button `sm` + more ghost iconOnly `sm` opening a Dropdown menu |
| Selected row | bg-weak | `selected:bg-secondary` | `bg-primary-subtle` |
| Footer | n/a | pagination row `px-6 pt-3 pb-4`, border-t | padding 16 / 12, border-t; summary + rows per page, Pagination full width |
