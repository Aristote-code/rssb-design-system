import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { ClaimsFilters } from "./_examples/claims";
import { FacilitiesFiltersOff } from "./_examples/empty";
import { EmployerDistrictFilters } from "./_examples/long-list";
import { EmployersMoreFilters } from "./_examples/more-filters";
import { ContributionChips } from "./_examples/quick-chips";
import { FiltersInFrench } from "./_examples/translated";

export const metadata: Metadata = { title: "Filter bar" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "filter-bar", "_examples");
const source = (file: string) => readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();

const PARTS = [
  { name: "FilterMenu", what: "One filter: label, options ({ value, label, description? }), selection (\"multiple\" checkbox items, the default, or \"single\" radio items), value (string[]), onValueChange, align, disabled, search (on by itself past 7 options). An sm Button, outline while off and secondary with the count while on; \"Clear\" ends the menu while any value is on." },
  { name: "FilterBarMore", what: "\"More filters\": count (the filters on inside), children (the fields), onApply, onClear, onOpenChange. An sm Button (setting-4) that opens a Popover titled \"More filters\" with the fields, Clear and Apply." },
  { name: "ActiveFilter", what: "The type of one active filter: key, label (\"Status: Paid\"), onRemove. FilterBar shows each as a removable sm Tag." },
  { name: "defaultFilterBarText", what: "The English words: active, clearAll, clear, more, apply, trigger(label, count), count(n), search(label), noMatches, results(n). Pass the translations in text." },
];

export default function FilterBarPage() {
  const examples: ComponentExample[] = [
    {
      id: "claims",
      title: "Claims, with active filters",
      notes: [
        "A row of sm filter Buttons: each opens a Dropdown menu of its values. Several values (Status, Benefit) are checkbox items and the menu stays open while people tick; one value (Submitted) is radio items and choosing closes it. A filter that is on turns secondary and shows its count.",
        "Under the row, each value on is a removable Tag that names the filter and the value, then Clear all. Remove a Tag and focus moves to the next one.",
      ],
      a11y: "The bar is a group named by its label (\"Filter claims\"); the Tags are a group named \"Active filters\". The number of filters on is announced when it changes.",
      code: source("claims"),
      render: <ExampleWidth id="claims" width="fit"><ClaimsFilters /></ExampleWidth>,
    },
    {
      id: "long-list",
      title: "A long filter, with search",
      notes: [
        "A filter with more than 7 values (30 districts) pins the Dropdown menu's search field at the top of its menu, \"Search district\", and stays one comfortable height with the values scrolling under it. Typing narrows them; ticking keeps the menu and the text, so people can tick several. A short filter (Sector) has no search.",
        "A list of hundreds, or one on a server, goes in FilterBarMore as a Combobox.",
      ],
      a11y: "Focus starts in the field; ArrowDown moves to the first value shown and ArrowUp on it returns to the field; Space ticks; Escape clears the text, then closes. The number found is announced.",
      code: source("long-list"),
      render: <ExampleWidth id="long-list" width="fit"><EmployerDistrictFilters /></ExampleWidth>,
    },
    {
      id: "more-filters",
      title: "More filters",
      notes: [
        "Filters people use less, or that need a field of their own (a Combobox of 30 districts, a Select of sizes), go in FilterBarMore: an sm Button that opens a Popover with the fields, Clear and, when the fields do not apply as they change, Apply. Its count says how many of them are on.",
      ],
      code: source("more-filters"),
      render: <ExampleWidth id="more-filters" width="fit"><EmployersMoreFilters /></ExampleWidth>,
    },
    {
      id: "quick-chips",
      title: "Quick filters as selectable Tags",
      notes: ["A few on-or-off filters people use all the time can be selectable Tags in the row instead of a menu. Without activeFilters, pass activeCount so Clear all shows and the count is announced."],
      a11y: "Each Tag is a toggle button with aria-pressed.",
      code: source("quick-chips"),
      render: <ExampleWidth id="quick-chips" width="fit"><ContributionChips /></ExampleWidth>,
    },
    {
      id: "all-off",
      title: "Nothing filtered",
      notes: ["With every filter off, the Buttons are outline, there are no Tags and no Clear all: the row is as quiet as it gets."],
      code: source("empty"),
      render: <ExampleWidth id="all-off" width="fit"><FacilitiesFiltersOff /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Translated",
      notes: ["Every word comes from text; the filter Buttons and Tags wrap onto more rows as French labels grow."],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="fit"><FiltersInFrench /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="filter-bar"
      hero={{ code: source("claims"), render: <ExampleWidth id="hero" width="fit"><ClaimsFilters /></ExampleWidth> }}
      usage={{
        path: "/app/claims/filters.tsx",
        code: source("claims"),
        intro: <>FilterBar lays out RSSB Buttons, Dropdown menus, a Popover and Tags for filtering a list. Copy filter-bar.tsx with button.tsx, dropdown-menu.tsx, popover.tsx and tag.tsx beside it.</>,
        guidance: [
          "Put the filters people use most in the row as FilterMenus (2 to 4), the rest in FilterBarMore.",
          "Name each filter with a noun (\"Status\", \"Benefit\"); its values in the order people expect.",
          "Show the active filters as Tags that say both the filter and the value (\"Status: Paid\"), with Clear all.",
          "The product filters and says how many rows match (a status line or the table's count); when nothing matches, an EmptyState offers to clear the filters.",
          "In a table, put the FilterBar (or FilterMenus) in the TableToolbar beside the search.",
        ],
      }}
      examples={examples}
      api={
        <DocTable
          caption="Other parts of filter-bar.tsx"
          columns={[
            { label: "Part", width: "24%" },
            { label: "What it does", width: "76%" },
          ]}
          rows={PARTS.map((p) => ({ key: p.name, cells: [<Chip key="n">{p.name}</Chip>, <CellText key="w">{p.what}</CellText>] }))}
        />
      }
    />
  );
}
