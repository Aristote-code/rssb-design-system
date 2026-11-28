import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { EmployeesBulk } from "./_examples/bulk";
import { ClaimsQueue } from "./_examples/claims-queue";
import { ToolbarInFrench } from "./_examples/translated";
import { FacilityInvoices } from "./_examples/with-filter-bar";

export const metadata: Metadata = { title: "Table toolbar" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "table-toolbar", "_examples");
const source = (file: string) => readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();

const PARTS = [
  { name: "TableToolbarActions", what: "The table's own actions (Columns, Export, Add employee), pushed to the end of the tool row; they wrap under the tools on a narrow screen." },
  { name: "TableColumnsMenu", what: "\"Columns\": columns ({ id, label, visible, required? }), onColumnsChange, text. An sm outline Button (setting-4) that opens a Dropdown menu with a checkbox item per column; required columns and the last shown one cannot be hidden." },
  { name: "TableColumn", what: "The type of one column of TableColumnsMenu." },
  { name: "defaultTableToolbarText", what: "The English words: selected(count), clearSelection, columns. Pass the translations in text." },
];

export default function TableToolbarPage() {
  const examples: ComponentExample[] = [
    {
      id: "claims-queue",
      title: "Claims queue",
      notes: [
        "A claims officer's queue: the title and how many claims show, then a search, a Status filter, and at the end Columns and Export. Every control is sm (36). Tick rows and the same row becomes the bulk bar.",
        "Columns hides District by default; Member cannot be hidden, since it says what a row is.",
      ],
      a11y: "The toolbar is a group named by its label. The bulk bar's count is announced when it appears and changes; after Clear selection, focus goes to the search.",
      code: source("claims-queue"),
      render: <ExampleWidth id="claims-queue" width="full"><ClaimsQueue caption="Your claims queue" /></ExampleWidth>,
    },
    {
      id: "bulk",
      title: "Bulk bar",
      notes: [
        "While rows are selected, the title and tools give way to how many are selected, the actions for them (sm Buttons, a destructive one last) and Clear selection at the end. The selected rows are bg-primary-subtle.",
      ],
      code: source("bulk"),
      render: <ExampleWidth id="bulk" width="full"><EmployeesBulk /></ExampleWidth>,
    },
    {
      id: "with-filter-bar",
      title: "With a filter bar",
      notes: ["A health facility's invoices: the search, a FilterBar of two filters with Clear all, and the primary action at the end. On a phone the tools wrap, the search first."],
      code: source("with-filter-bar"),
      render: <ExampleWidth id="with-filter-bar" width="full"><FacilityInvoices /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Translated",
      notes: ["The count, Clear selection and Columns come from text; the bulk bar's actions wrap when French labels grow."],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="full"><ToolbarInFrench /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="table-toolbar"
      hero={{ code: source("claims-queue"), render: <ExampleWidth id="hero" width="full"><ClaimsQueue /></ExampleWidth> }}
      usage={{
        path: "/app/claims/queue.tsx",
        code: source("bulk"),
        intro: <>TableToolbar goes in the toolbar slot of the RSSB <a href="/components/table">Table</a>. Copy table-toolbar.tsx with button.tsx and dropdown-menu.tsx beside it.</>,
        guidance: [
          "Order: title and count, search, filters, then the table's own actions at the end (TableToolbarActions).",
          "Every control in the row is sm (36): SearchField size=\"sm\" landmark={false}, FilterMenu, sm Buttons.",
          "Row selection: a Checkbox column with a select-all in the header (indeterminate while some are ticked), selected rows on TableRow selected, and selectedCount on the toolbar.",
          "Bulk actions say what they do to the selected rows (\"Assign to me\", \"Export selected\"); a destructive one last, with a confirmation.",
          "Columns: required for the column that says what a row is; keep the person's choice.",
        ],
      }}
      examples={examples}
      api={
        <DocTable
          caption="Other parts of table-toolbar.tsx"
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
