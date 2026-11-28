# Pagination measurements (AlignUI | Untitled | RSSB)

Sources: `reference/untitledui/components-pagination/catalogue/04-card-default.*`, `11-card-advanced.*`, `01-pagination-example.*`; `reference/alignui/ui-pagination/screenshots/sections/01-base-componentspaginationpagination-is-a-desktop.png`.

| Part | AlignUI v1.2 | Untitled UI | RSSB |
|---|---|---|---|
| Layout | centred: « ‹ numbers › » | Previous start, numbers centred, Next end (`justify-between`, `flex-1` ends) | Untitled layout |
| Page item | 32 square, rounded-8 (rounded variant: full) | `size-9` (36), `rounded-lg` 8, `p-3`, text-sm medium quaternary | 36 (sm) / 40 (md) min square, `radius-md`, `px-8`, `caption-medium` `text-secondary` |
| Gap between items | 8 | `gap-0.5` (2) | `space-4` |
| Current page | bordered, strong text | `bg-primary_hover`, text-secondary | `bg-primary-subtle`, `text-link`, `caption-bold`, `aria-current` |
| Hover | bg-weak | `bg-primary_hover` | `bg-muted`, `text-primary` |
| Previous / Next | icon buttons | secondary (outline) Button sm with arrow + word | Button `outline` at size, arrow + word |
| Ellipsis | "..." item | `size-9` tertiary "…" | at item size, `text-muted`, aria-hidden |
| Mobile | wraps | "Page 1 of 10" with arrow buttons (`md:hidden`) | "Page 3 of 10" with worded Previous / Next below 640 |
| Rows per page | n/a | "Rows per page" + select 10, inline (card-advanced) | PaginationPageSize: label + outline Button + radio menu |
| Summary | n/a | "Page 1 of 10" input | PaginationSummary "1–10 of 248" |
