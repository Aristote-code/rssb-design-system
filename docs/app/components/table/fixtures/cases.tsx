"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { EmptyState } from "@/registry/ui/empty-state";
import { TableToolbar } from "@/registry/ui/table-toolbar";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableExpandButton,
  TableExpandedRow,
  TableHead,
  TableHeader,
  TableLoading,
  TableNoValue,
  TableRow,
  TableRowActions,
  TableSelectAll,
  TableSelectRow,
  useTableSelection,
  useTableSort,
  type TableDensity,
  type TableResponsive,
  type TableSort,
} from "@/registry/ui/table";

const ROWS = [
  { id: "CLM-0142", name: "Uwase Aline", amount: 184_500, status: "Paid" },
  { id: "CLM-0141", name: "Habimana Eric", amount: 92_000, status: "In review" },
  { id: "CLM-0139", name: "Mukamana Grace", amount: 37_800, status: "Refused" },
];

function Head({ sort, onSort }: { sort?: TableSort; onSort?: () => void }) {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>
          <Checkbox size="sm" aria-label="Select all claims" />
        </TableHead>
        <TableHead>Claim</TableHead>
        <TableHead hideInStack>Patient</TableHead>
        <TableHead align="end" sort={sort} onSortChange={onSort}>
          Amount (RWF)
        </TableHead>
        <TableHead>Status</TableHead>
        <TableHead>
          <span className="sr-only">Actions</span>
        </TableHead>
      </TableRow>
    </TableHeader>
  );
}

function Rows({ selected = [] as string[] }) {
  return (
    <>
      {ROWS.map((r) => (
        <TableRow key={r.id} selected={selected.includes(r.id)}>
          <TableCell>
            <Checkbox size="sm" aria-label={`Select claim ${r.id}`} checked={selected.includes(r.id)} onCheckedChange={() => {}} />
          </TableCell>
          <TableCell primary>
            <a href={`#${r.id}`} className="text-link underline">
              {r.id}
            </a>
          </TableCell>
          <TableCell>{r.name}</TableCell>
          <TableCell align="end">{r.amount.toLocaleString("en-US")}</TableCell>
          <TableCell>
            <Badge variant={r.status === "Paid" ? "success" : r.status === "Refused" ? "error" : "primary"}>{r.status}</Badge>
          </TableCell>
          <TableCell>
            <TableRowActions label={`claim ${r.id}`}>
              <DropdownMenuItem>View claim</DropdownMenuItem>
              <DropdownMenuItem>Download receipt</DropdownMenuItem>
            </TableRowActions>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

/* Selection with useTableSelection, TableSelectAll / TableSelectRow and TableToolbar's bulk bar. */
function SelectionCase() {
  const selection = useTableSelection(ROWS.map((r) => r.id));
  return (
    <Table
      toolbar={
        <TableToolbar label="Claims" title="Claims" selectedCount={selection.count} onClearSelection={selection.clear} bulkActions={<Button size="sm" variant="outline">Assign</Button>}>
          <Button size="sm" variant="outline">
            Export
          </Button>
        </TableToolbar>
      }
    >
      <TableCaption visuallyHidden>Selectable claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <TableSelectAll selection={selection} label="claims" />
          </TableHead>
          <TableHead>Claim</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((r) => (
          <TableRow key={r.id} selected={selection.isSelected(r.id)}>
            <TableCell>
              <TableSelectRow selection={selection} value={r.id} label={`claim ${r.id}`} />
            </TableCell>
            <TableCell primary>{r.id}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* useTableSort over names and amounts (one row has no amount, which sorts last both ways). */
function SortHookCase() {
  const data = [...ROWS, { id: "CLM-0100", name: "Ingabire Diane", amount: null as unknown as number, status: "In review" }];
  const { rows, sortProps } = useTableSort(data, { columns: { name: (r) => r.name, amount: (r) => r.amount } });
  return (
    <Table>
      <TableCaption visuallyHidden>Sorted claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead {...sortProps("name")}>Patient</TableHead>
          <TableHead align="end" {...sortProps("amount")}>
            Amount (RWF)
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.id}>
            <TableCell>{r.name}</TableCell>
            <TableCell align="end">{r.amount ? r.amount.toLocaleString("en-US") : <TableNoValue />}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* Row menus on the more Button and on a right-click of the row; the last row's actions are off. */
function ContextMenuCase() {
  const [chosen, setChosen] = React.useState("");
  return (
    <>
      <Table>
        <TableCaption visuallyHidden>Claims with row menus</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Claim</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((r, i) => (
            <TableRow key={r.id}>
              <TableCell primary>
                <a href={`#${r.id}`} className="text-link underline">
                  {r.id}
                </a>{" "}
                <span data-part="plain">{r.name}</span>
              </TableCell>
              <TableCell>
                <TableRowActions label={`claim ${r.id}`} contextMenu disabled={i === ROWS.length - 1}>
                  <DropdownMenuItem onSelect={() => setChosen(`View ${r.id}`)}>View claim</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setChosen(`Download ${r.id}`)}>Download receipt</DropdownMenuItem>
                </TableRowActions>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p data-part="chosen">{chosen}</p>
    </>
  );
}

export function TableCases() {
  const [sort, setSort] = React.useState<TableSort>("none");
  const [open, setOpen] = React.useState(false);
  const densities: TableDensity[] = ["comfortable", "compact"];
  const modes: TableResponsive[] = ["scroll", "stack"];
  return (
    <div className="grid min-w-0 gap-32">
      {densities.flatMap((d) =>
        modes.map((m) => (
          <div key={`${d}-${m}`} data-case={`${d}-${m}`} className="min-w-0">
            <Table density={d} responsive={m}>
              <TableCaption>
                Claims {d} {m}
              </TableCaption>
              <Head />
              <TableBody>
                <Rows selected={["CLM-0141"]} />
              </TableBody>
            </Table>
          </div>
        )),
      )}
      <div data-case="stack-empty-cell" className="min-w-0">
        <Table density="compact" responsive="stack">
          <TableCaption visuallyHidden>Claims with an optional note</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Claim</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Note</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell primary>CLM-0142</TableCell>
              <TableCell>In review</TableCell>
              <TableCell>Receipt asked for</TableCell>
            </TableRow>
            <TableRow>
              <TableCell primary>CLM-0141</TableCell>
              <TableCell>Paid</TableCell>
              <TableCell />
            </TableRow>
          </TableBody>
        </Table>
      </div>
      {/* A staff log stacked on a phone: wide labelled actions ("View changes") and a menu, on some rows only. */}
      <div data-case="stack-row-actions" className="min-w-0">
        <Table density="compact" responsive="stack">
          <TableCaption visuallyHidden>Audit log with row actions</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>What</TableHead>
              <TableHead>Details</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>14 Dec 2026, 09:12</TableCell>
              <TableCell primary>
                <a href="#MSG-2026-18204" className="text-link underline">
                  MSG-2026-18204, edited and resent to Mukamana Grace
                </a>
              </TableCell>
              <TableCell>Wording changed</TableCell>
              <TableCell>
                <TableRowActions
                  label="entry MSG-2026-18204"
                  primaryAction={
                    <Button variant="ghost" size="sm">
                      View changes
                    </Button>
                  }
                >
                  <DropdownMenuItem>Open the message</DropdownMenuItem>
                </TableRowActions>
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>14 Dec 2026, 08:40</TableCell>
              <TableCell primary>MSG-2026-18190</TableCell>
              <TableCell>Resent</TableCell>
              <TableCell />
            </TableRow>
          </TableBody>
        </Table>
      </div>
      <div data-case="sortable" className="min-w-0">
        <Table>
          <TableCaption visuallyHidden>Sortable claims</TableCaption>
          <Head sort={sort} onSort={() => setSort((s) => (s === "ascending" ? "descending" : "ascending"))} />
          <TableBody>
            <Rows />
          </TableBody>
        </Table>
      </div>
      <div data-case="selection" className="min-w-0">
        <SelectionCase />
      </div>
      <div data-case="sort-hook" className="min-w-0">
        <SortHookCase />
      </div>
      <div data-case="context-menu" className="min-w-0">
        <ContextMenuCase />
      </div>
      <div data-case="loading" className="min-w-0">
        <Table>
          <TableCaption visuallyHidden>Loading claims</TableCaption>
          <Head />
          <TableBody>
            <TableLoading label="Loading claims" rows={3} />
          </TableBody>
        </Table>
      </div>
      <div data-case="empty" className="min-w-0">
        <Table>
          <TableCaption visuallyHidden>No claims</TableCaption>
          <Head />
          <TableBody>
            <TableEmpty>
              <EmptyState size="sm" titleAs="h2" title="No claims yet" />
            </TableEmpty>
          </TableBody>
        </Table>
      </div>
      <div data-case="error" className="min-w-0">
        <Table>
          <TableCaption visuallyHidden>Claims failed</TableCaption>
          <Head />
          <TableBody>
            <TableEmpty>
              <EmptyState size="sm" variant="error" titleAs="h2" title="Claims could not load" actions={<Button variant="secondary">Try again</Button>} />
            </TableEmpty>
          </TableBody>
        </Table>
      </div>
      <div data-case="expandable" className="min-w-0">
        <Table>
          <TableCaption visuallyHidden>Expandable</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>
                <span className="sr-only">Details</span>
              </TableHead>
              <TableHead>Beneficiary</TableHead>
              <TableHead>Share</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>
                <TableExpandButton label="Uwimana Claudine" expanded={open} controls="fixture-detail" onClick={() => setOpen((o) => !o)} />
              </TableCell>
              <TableCell>Uwimana Claudine</TableCell>
              <TableCell>
                <TableNoValue />
              </TableCell>
            </TableRow>
            <TableExpandedRow id="fixture-detail" expanded={open}>
              <p>Bank of Kigali, ending 4471</p>
            </TableExpandedRow>
          </TableBody>
        </Table>
      </div>
      <div data-case="sticky" className="min-w-0">
        <Table stickyHeader>
          <TableCaption visuallyHidden>Sticky</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead align="end">Amount (RWF)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 20 }, (_, i) => (
              <TableRow key={i}>
                <TableCell>Month {i + 1}</TableCell>
                <TableCell align="end">{(214_600 + i * 1000).toLocaleString("en-US")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
