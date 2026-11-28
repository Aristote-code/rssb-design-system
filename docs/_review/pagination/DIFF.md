# Pagination: intentional differences

Internal review notes; never linked from the docs.

| What | Canonical / brief | RSSB build | Why |
|---|---|---|---|
| Previous / Next variant | brief: ghost; Untitled: secondary outline | Button `outline` | Untitled table footer; visible edge separates them from page numbers |
| Gap | Untitled 2, Figma 2 | 4 | brief: `space-2` is for hairlines |
| Item size | Untitled 36, Figma 40x36 | square at 36 / 40 by `size` | size parity |
| Compact | Untitled icon-only arrows | worded Previous / Next | D-P3 |
| Compact wrap | D-P4: "Page 3 of 10" on its own line above when it does not fit | flex-wrap; the position wraps between the buttons | no container query in the preset |
| Summary and page size | D-P6: Table footer only | exported as PaginationSummary and PaginationPageSize, placed in the Table footer | coordinator spec asks for them with Pagination |
| Page size control | Untitled native select | Dropdown menu radio group behind an outline Button | RSSB Select keeps its label above the box |
| Current page | brief: span | span with aria-current | as brief |
