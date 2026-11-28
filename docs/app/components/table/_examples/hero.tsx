"use client";

import * as React from "react";
import { Avatar } from "@/registry/ui/avatar";
import { Badge, type BadgeVariant } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { Pagination, PaginationPageSize, PaginationSummary } from "@/registry/ui/pagination";
import { SearchField } from "@/registry/ui/search-field";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowActions,
  TableSelectAll,
  TableSelectRow,
  useTableSelection,
  useTableSort,
} from "@/registry/ui/table";
import { TableToolbar, TableToolbarActions } from "@/registry/ui/table-toolbar";

type Status = "Pending" | "In review" | "Changes requested" | "Approved" | "Rejected";
type Application = { id: string; name: string; rssbNumber: string; benefit: string; submitted: string; day: number; pension: number; status: Status };

const STATUS: Record<Status, BadgeVariant> = { Pending: "neutral", "In review": "primary", "Changes requested": "warning", Approved: "success", Rejected: "error" };
const NAMES = ["Uwase Aline", "Habimana Eric", "Mukamana Grace", "Niyonzima Jean", "Ingabire Diane", "Mugisha Patrick", "Uwimana Claudine", "Nshimiyimana Joseph"];
const BENEFITS = ["Old age pension", "Invalidity pension", "Survivor's pension"];
const STATUSES: Status[] = ["Pending", "In review", "Changes requested", "Approved", "Rejected"];

/* 48 applications, as the server would return them. */
const APPLICATIONS: Application[] = Array.from({ length: 48 }, (_, i) => ({
  id: `PA-2026-${String(1042 - i).padStart(5, "0")}`,
  name: NAMES[i % NAMES.length],
  rssbNumber: `RS${String(48213077 + i * 7919).slice(0, 8)}`,
  benefit: BENEFITS[i % BENEFITS.length],
  day: 28 - (i % 27),
  submitted: `${28 - (i % 27)} Nov 2026`,
  pension: 85000 + ((i * 37013) % 240000),
  status: STATUSES[(i * 3) % STATUSES.length],
}));

export function PensionApplications() {
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const q = query.trim().toLowerCase();
  const found = APPLICATIONS.filter((a) => !q || a.id.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.rssbNumber.toLowerCase().includes(q));
  // Newest first; both sortable columns start largest first.
  const { rows, sortProps } = useTableSort(found, {
    columns: { submitted: (a) => a.day, pension: (a) => a.pension },
    initial: { column: "submitted", direction: "descending" },
    firstDirection: { submitted: "descending", pension: "descending" },
  });
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pageCount);
  const shown = rows.slice((current - 1) * pageSize, current * pageSize);
  // The header Checkbox selects the rows on this page; selections on other pages stay.
  const selection = useTableSelection(shown.map((a) => a.id));
  const busy = selection.count > 0;

  return (
    <Table
      toolbar={
        <TableToolbar
          label="Pension applications"
          title="Pension applications"
          count={`${found.length} applications`}
          selectedCount={selection.count}
          onClearSelection={selection.clear}
          bulkActions={
            <>
              <Button size="sm" variant="outline" leadingIcon="user-add">
                Assign
              </Button>
              <Button size="sm" variant="outline" leadingIcon="document-download">
                Export selected
              </Button>
            </>
          }
        >
          <SearchField
            size="sm"
            label="Search applications"
            placeholder="Application no., name or RSSB number"
            landmark={false}
            value={query}
            onValueChange={(v) => {
              setQuery(v);
              setPage(1);
            }}
            className="w-full sm:w-auto sm:min-w-dialog-sm-width"
          />
          <TableToolbarActions>
            <Button size="sm" variant="outline" leadingIcon="document-download">
              Export
            </Button>
          </TableToolbarActions>
        </TableToolbar>
      }
      footer={
        <>
          <div className="flex w-full flex-wrap items-center justify-between gap-16">
            <PaginationSummary page={current} pageSize={pageSize} total={rows.length} />
            <PaginationPageSize
              value={pageSize}
              onValueChange={(n) => {
                setPageSize(n);
                setPage(1);
              }}
            />
          </div>
          <Pagination page={current} pageCount={pageCount} onPageChange={setPage} label="Pension applications pages" className="w-full" />
        </>
      }
    >
      <TableCaption visuallyHidden>All pension applications</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <TableSelectAll selection={selection} label="applications on this page" disabled={shown.length === 0} />
          </TableHead>
          <TableHead>Application no.</TableHead>
          <TableHead>Applicant</TableHead>
          <TableHead>Benefit</TableHead>
          <TableHead {...sortProps("submitted")}>Submitted on</TableHead>
          <TableHead align="end" {...sortProps("pension")}>
            Monthly pension (RWF)
          </TableHead>
          <TableHead>Status</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shown.map((a) => (
          <TableRow key={a.id} selected={selection.isSelected(a.id)}>
            <TableCell>
              <TableSelectRow selection={selection} value={a.id} label={`application ${a.id}`} />
            </TableCell>
            <TableCell primary>
              <a href={`#${a.id}`} className="rounded-sm text-caption-medium text-link underline hover:text-link-hover focus-visible:focus-ring">
                {a.id}
              </a>
            </TableCell>
            <TableCell>
              <span className="flex items-center gap-12">
                <Avatar size="sm" name={a.name} decorative />
                <span className="grid">
                  <span>{a.name}</span>
                  <span className="text-muted">{a.rssbNumber}</span>
                </span>
              </span>
            </TableCell>
            <TableCell>{a.benefit}</TableCell>
            <TableCell>{a.submitted}</TableCell>
            <TableCell align="end">{a.pension.toLocaleString("en-US")}</TableCell>
            <TableCell>
              <Badge variant={STATUS[a.status]}>{a.status}</Badge>
            </TableCell>
            <TableCell>
              <TableRowActions
                label={`application ${a.id}`}
                contextMenu
                disabled={busy}
                primaryAction={
                  <Button variant="ghost" size="sm" disabled={busy}>
                    Review
                  </Button>
                }
              >
                <DropdownMenuItem leadingIcon="user-add">Assign to me</DropdownMenuItem>
                <DropdownMenuItem leadingIcon="document-download">Download file</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" leadingIcon="trash">
                  Withdraw application
                </DropdownMenuItem>
              </TableRowActions>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
