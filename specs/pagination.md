# Pagination: rules for agents

Pagination moves between the pages of a long list or table: claims, members, health facilities. Facts (props, values, tokens) are in [pagination.spec.json](pagination.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/pagination.tsx` to `components/ui/pagination.tsx` unchanged, beside `button.tsx`, `dropdown-menu.tsx` and the Icon files, then:

```tsx
import { Pagination } from "@/components/ui/pagination";

export function ClaimsPages({ page }: { page: number }) {
  return <Pagination page={page} pageCount={24} getHref={(p) => `/claims?page=${p}`} label="Claims pages" />;
}
```

## Anatomy

| Part | What it is |
|---|---|
| Previous / Next | Button `outline` at `size`, with `arrow-left` / `arrow-right` and the word. Disabled on the first / last page. |
| Page items | Square at the Button height (36 / 40), `radius-md`, `caption-medium` `text-secondary`, 4 apart. Hover `bg-muted`. |
| Current page | `bg-primary-subtle`, `text-link`, `caption-bold`, `aria-current="page"`; not a link. |
| Ellipsis | "…" in `text-muted` for each gap; hidden from screen readers. |
| Compact | Previous, "Page 3 of 10", Next: below 640 with `layout="auto"`, always with `layout="compact"`. |
| PaginationSummary | "1–10 of 248" in `caption-regular` `text-secondary`, announced politely. |
| PaginationPageSize | "Rows per page" and an outline Button opening a menu of 10, 25, 50. |

## Rules

1. **Links first.** `getHref` makes every page a link, so the page is in the URL. Use `onPageChange` alone only for lists that are not addressed by URL.
2. **Name the nav** for its list: `label="Claims pages"`.
3. **Seven slots.** Keep `siblingCount` at 1; 2 only on wide officer screens.
4. **Size parity:** `md` by default, `sm` beside `sm` toolbar controls.
5. **Words:** "Previous" and "Next" from the translation files (`text`), never "Prev", "«" or arrows alone.
6. **Focus after a page change** goes to the list's heading or caption; `PaginationSummary` announces the new rows.
7. **In a table**, put PaginationSummary (and PaginationPageSize for dense officer tables) and Pagination in the Table `footer`.
8. **Not for periods.** Statements and contribution histories move by month or year, not by page number.
9. **Never restyle.** `className` is layout only.
10. **Load more** (`PaginationLoadMore`) under feeds and phone lists read from the top (payments, notifications, an activity log); tables people search and come back to keep the numbered pages. Keep focus on its Button while loading.

## Good examples

### Claims list

```tsx
import { Pagination } from "@/components/ui/pagination";

export function ClaimsPages() {
  return <Pagination page={3} pageCount={24} getHref={(p) => `/claims?page=${p}`} label="Claims pages" />;
}
```

### A client-side list

```tsx
import { Pagination } from "@/components/ui/pagination";

export function DependantsPages({ page, onPageChange }: { page: number; onPageChange: (page: number) => void }) {
  return <Pagination page={page} pageCount={6} onPageChange={onPageChange} label="Dependants pages" />;
}
```

### In a card

```tsx
import { Pagination } from "@/components/ui/pagination";

export function PaymentsCardPages({ page, onPageChange }: { page: number; onPageChange: (page: number) => void }) {
  return <Pagination layout="compact" size="sm" page={page} pageCount={4} onPageChange={onPageChange} label="Pension payments pages" />;
}
```

### Summary and rows per page

```tsx
import { Pagination, PaginationPageSize, PaginationSummary } from "@/components/ui/pagination";

export function MembersFooter({ page, pageSize, setPage, setPageSize }: { page: number; pageSize: number; setPage: (p: number) => void; setPageSize: (n: number) => void }) {
  return (
    <div className="grid gap-16">
      <div className="flex flex-wrap items-center justify-between gap-16">
        <PaginationSummary page={page} pageSize={pageSize} total={1204} />
        <PaginationPageSize value={pageSize} onValueChange={setPageSize} />
      </div>
      <Pagination page={page} pageCount={Math.ceil(1204 / pageSize)} onPageChange={setPage} label="Members pages" />
    </div>
  );
}
```

### In French

```tsx
import { Pagination } from "@/components/ui/pagination";

export function PagesDesDemandes() {
  return (
    <Pagination
      page={3}
      pageCount={24}
      getHref={(p) => `/demandes?page=${p}`}
      label="Pages des demandes"
      text={{ previous: "Précédent", next: "Suivant", pageOf: (p, c) => `Page ${p} sur ${c}` }}
    />
  );
}
```

### Small under a dense table

```tsx
import { Pagination } from "@/components/ui/pagination";

export function EmployersPages() {
  return <Pagination size="sm" page={12} pageCount={40} getHref={(p) => `/employers?page=${p}`} label="Employers pages" />;
}
```

### Load more under a phone list

```tsx
"use client";

import { PaginationLoadMore } from "@/components/ui/pagination";

export function PaymentsLoadMore({ shown, total, loading, more }: { shown: number; total: number; loading: boolean; more: () => void }) {
  return <PaginationLoadMore shown={shown} total={total} loading={loading} onLoadMore={more} size="sm" />;
}
```

## Bad examples, with the fix

### Props the component does not have

```tsx bad unknown-prop
import { Pagination } from "@/components/ui/pagination";

export function Pages() {
  return <Pagination currentPage={3} totalPages={24} getHref={(p) => `/claims?page=${p}`} label="Claims pages" />;
}
```

Fix: `page={3} pageCount={24}`.

### A size that does not exist

```tsx bad unknown-value
import { Pagination } from "@/components/ui/pagination";

export function Pages() {
  return <Pagination size="lg" page={3} pageCount={24} getHref={(p) => `/claims?page=${p}`} label="Claims pages" />;
}
```

Fix: `size` is `sm` or `md`.

### Recoloured current page

```tsx bad colour-literal
import { Pagination } from "@/components/ui/pagination";

export function Pages() {
  return <Pagination className="text-[#3725c7]" page={3} pageCount={24} getHref={(p) => `/claims?page=${p}`} label="Claims pages" />;
}
```

Fix: leave the colours to the component.

### Arrows alone, no name

The linter cannot catch this; review does. Two arrow buttons and a page count built by hand lose the page numbers, the links and the labels.

```tsx bad
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export function Pager() {
  return (
    <div className="flex items-center gap-8">
      <Button variant="outline" iconOnly aria-label="Back">
        <Icon name="arrow-left" />
      </Button>
      <span className="text-caption-medium text-secondary">3 / 24</span>
      <Button variant="outline" iconOnly aria-label="Forward">
        <Icon name="arrow-right" />
      </Button>
    </div>
  );
}
```

Fix: `<Pagination page={3} pageCount={24} getHref={…} label="Claims pages" />`; on small screens it shows "Page 3 of 10" with Previous and Next itself.
