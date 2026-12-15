# Filter bar: rules for agents

The filters above a list or a table: a row of sm filter menus, "More filters" in a Popover for the rarer ones, and the active filters as removable Tags with Clear all. Built from [Button](button.md), [Dropdown menu](dropdown-menu.md), [Popover](popover.md) and [Tag](tag.md). Facts (props, values, tokens) of FilterBar, FilterMenu and FilterBarMore are in [filter-bar.spec.json](filter-bar.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/filter-bar.tsx` to `components/ui/filter-bar.tsx` unchanged (with button.tsx, dropdown-menu.tsx, popover.tsx, tag.tsx and the Icon files), then:

```tsx
import { useState } from "react";
import { FilterBar, FilterMenu } from "@/components/ui/filter-bar";

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
];

export function ClaimFilters() {
  const [status, setStatus] = useState<string[]>([]);
  return (
    <FilterBar
      label="Filter claims"
      activeFilters={status.map((v) => ({ key: v, label: `Status: ${STATUSES.find((s) => s.value === v)?.label}`, onRemove: () => setStatus((s) => s.filter((x) => x !== v)) }))}
      onClearAll={() => setStatus([])}
    >
      <FilterMenu label="Status" options={STATUSES} value={status} onValueChange={setStatus} />
    </FilterBar>
  );
}
```

## Rules

1. **The product filters.** FilterBar holds no rows: it shows the filters and the values on, and the product filters its list and says how many rows match.
2. **2 to 4 filters in the row** as FilterMenus, the ones people use most; the rest in `FilterBarMore`, which takes fields of its own (a Combobox for a long list, a date range).
3. **A filter is a noun** ("Status", "Benefit", "District"); its values in the order people expect. `selection="single"` for one value (a period); the default allows several. A FilterMenu with more than 7 values pins the Dropdown menu's search field at the top of its menu ("Search district", from `text.search`), counted on the options so Clear never turns it on; `search` forces it on or off. A list of hundreds goes in FilterBarMore as a Combobox.
4. **Active filters say the filter and the value** ("Status: Paid") as removable Tags, with Clear all (`onClearAll`). Without Tags (selectable Tags in the row), pass `activeCount`. Quick filters as selectable Tags are md: 36 like the sm controls beside them, and a 40 target on a phone.
5. **In a table,** the filters go in the TableToolbar beside the search; every control there is sm.
6. **When nothing matches,** show an EmptyState that offers to clear the filters.
7. **Never restyle.** The Buttons, menus and Tags are the components' own.

## Good examples

### One value: the period

```tsx
import { useState } from "react";
import { FilterBar, FilterMenu } from "@/components/ui/filter-bar";

const PERIODS = [
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
];

export function PeriodFilter() {
  const [period, setPeriod] = useState<string[]>(["30"]);
  return (
    <FilterBar label="Filter statements" activeCount={period.length} onClearAll={() => setPeriod([])}>
      <FilterMenu label="Period" selection="single" options={PERIODS} value={period} onValueChange={setPeriod} />
    </FilterBar>
  );
}
```

### A long filter: districts, with search

```tsx
import { useState } from "react";
import { FilterBar, FilterMenu, type FilterOption } from "@/components/ui/filter-bar";

export function DistrictFilter({ districts }: { districts: FilterOption[] }) {
  const [district, setDistrict] = useState<string[]>([]);
  return (
    <FilterBar label="Filter employers" activeCount={district.length} onClearAll={() => setDistrict([])}>
      <FilterMenu label="District" options={districts} value={district} onValueChange={setDistrict} />
    </FilterBar>
  );
}
```

### More filters with a Combobox

```tsx
import { useState } from "react";
import { Combobox } from "@/components/ui/combobox";
import { FilterBar, FilterBarMore } from "@/components/ui/filter-bar";

export function EmployerFilters({ districts }: { districts: { value: string; label: string }[] }) {
  const [district, setDistrict] = useState("");
  return (
    <FilterBar label="Filter employers" activeCount={district ? 1 : 0} onClearAll={() => setDistrict("")}>
      <FilterBarMore count={district ? 1 : 0} onClear={() => setDistrict("")}>
        <Combobox label="District" hideNecessity size="sm" placeholder="Search districts" options={districts} value={district} onValueChange={setDistrict} />
      </FilterBarMore>
    </FilterBar>
  );
}
```

### Quick filters as selectable Tags

```tsx
import { useState } from "react";
import { FilterBar } from "@/components/ui/filter-bar";
import { Tag } from "@/components/ui/tag";

export function QuickFilters() {
  const [overdue, setOverdue] = useState(false);
  return (
    <FilterBar label="Filter contributions" activeCount={overdue ? 1 : 0} onClearAll={() => setOverdue(false)}>
      <Tag selected={overdue} onSelectedChange={setOverdue}>Overdue</Tag>
    </FilterBar>
  );
}
```

### Translated

```tsx
import { useState } from "react";
import { FilterBar, FilterMenu } from "@/components/ui/filter-bar";

export function FiltresFr() {
  const [status, setStatus] = useState<string[]>([]);
  return (
    <div lang="fr">
      <FilterBar label="Filtrer les demandes" activeCount={status.length} onClearAll={() => setStatus([])} text={{ clearAll: "Tout effacer", clear: "Effacer", active: "Filtres actifs", search: (label) => `Rechercher : ${label.toLowerCase()}`, noMatches: "Aucun résultat" }}>
        <FilterMenu label="Statut" options={[{ value: "approved", label: "Approuvée" }]} value={status} onValueChange={setStatus} />
      </FilterBar>
    </div>
  );
}
```

## Bad examples, with the fix

### A filter built from raw buttons

```tsx bad raw-element
export function StatusFilter() {
  return (
    <div className="flex gap-8">
      <button>Status</button>
      <button>Clear all</button>
    </div>
  );
}
```

Fix: a FilterMenu (an RSSB Button with a Dropdown menu) and `onClearAll` on the FilterBar.

### A filter Button restyled, with a prop it does not have

```tsx bad unknown-prop colour-literal
import { FilterMenu } from "@/components/ui/filter-bar";

export function StatusFilter() {
  return <FilterMenu label="Status" options={[]} value={[]} onValueChange={() => {}} colour="#4f46e5" />;
}
```

Fix: a filter that is on turns secondary and shows its count by itself; FilterMenu takes no colour.

### Twelve filters in the row

```tsx bad
import { FilterBar, FilterMenu } from "@/components/ui/filter-bar";

export function TooMany({ names }: { names: string[] }) {
  return (
    <FilterBar label="Filter members">
      {names.map((n) => (
        <FilterMenu key={n} label={n} options={[]} value={[]} onValueChange={() => {}} />
      ))}
    </FilterBar>
  );
}
```

Fix (review only): keep 2 to 4 filters people use most in the row and put the rest in FilterBarMore.
