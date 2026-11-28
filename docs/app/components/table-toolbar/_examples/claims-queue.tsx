"use client";

import * as React from "react";
import { Badge, type BadgeVariant } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { FilterMenu, type FilterOption } from "@/registry/ui/filter-bar";
import { SearchField } from "@/registry/ui/search-field";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableColumnsMenu, TableToolbar, TableToolbarActions, type TableColumn } from "@/registry/ui/table-toolbar";

type Status = "Pending" | "In review" | "Changes requested" | "Approved";
const TONE: Record<Status, BadgeVariant> = { Pending: "neutral", "In review": "primary", "Changes requested": "warning", Approved: "success" };
const CLAIMS: { id: string; member: string; benefit: string; district: string; submitted: string; status: Status }[] = [
  { id: "CL-2026-00418", member: "Uwase Aline", benefit: "Occupational hazard", district: "Gasabo", submitted: "27 Nov 2026", status: "Pending" },
  { id: "CL-2026-00417", member: "Habimana Eric", benefit: "Maternity leave", district: "Kicukiro", submitted: "27 Nov 2026", status: "In review" },
  { id: "CL-2026-00415", member: "Mukamana Grace", benefit: "Invalidity pension", district: "Huye", submitted: "26 Nov 2026", status: "Changes requested" },
  { id: "CL-2026-00412", member: "Niyonzima Jean", benefit: "Old age pension", district: "Musanze", submitted: "25 Nov 2026", status: "In review" },
  { id: "CL-2026-00409", member: "Ingabire Diane", benefit: "Survivor's pension", district: "Rubavu", submitted: "24 Nov 2026", status: "Approved" },
];
const STATUSES: FilterOption[] = (["Pending", "In review", "Changes requested", "Approved"] as const).map((s) => ({ value: s, label: s }));
const START: TableColumn[] = [
  { id: "member", label: "Member", visible: true, required: true },
  { id: "benefit", label: "Benefit", visible: true },
  { id: "district", label: "District", visible: false },
  { id: "submitted", label: "Submitted on", visible: true },
  { id: "status", label: "Status", visible: true },
];

/* caption names the table's scroll region; this example is drawn twice on the docs page, so the second drawing passes its own. */
export function ClaimsQueue({ caption = "Claims waiting for a decision" }: { caption?: string }) {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<string[]>([]);
  const [columns, setColumns] = React.useState(START);
  const [selected, setSelected] = React.useState<string[]>([]);
  const show = (id: string) => columns.find((c) => c.id === id)?.visible;
  const q = query.trim().toLowerCase();
  const rows = CLAIMS.filter((c) => (!q || c.id.toLowerCase().includes(q) || c.member.toLowerCase().includes(q)) && (!status.length || status.includes(c.status)));
  const all = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const some = rows.some((r) => selected.includes(r.id));

  return (
    <Table
      toolbar={
        <TableToolbar
          label="Claims"
          title="Claims"
          count={`${rows.length} of ${CLAIMS.length} claims`}
          selectedCount={selected.length}
          onClearSelection={() => setSelected([])}
          bulkActions={
            <>
              <Button size="sm" variant="outline" leadingIcon="user-add">
                Assign to me
              </Button>
              <Button size="sm" variant="outline" leadingIcon="export">
                Export selected
              </Button>
            </>
          }
        >
          <SearchField size="sm" landmark={false} label="Search claims" placeholder="Claim number or member" value={query} onValueChange={setQuery} className="min-w-0 flex-1" />
          <FilterMenu label="Status" options={STATUSES} value={status} onValueChange={setStatus} />
          <TableToolbarActions>
            <TableColumnsMenu columns={columns} onColumnsChange={setColumns} />
            <Button size="sm" variant="outline" leadingIcon="export">
              Export
            </Button>
          </TableToolbarActions>
        </TableToolbar>
      }
    >
      <TableCaption visuallyHidden>{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox size="sm" aria-label="Select all claims shown" checked={all ? true : some ? "indeterminate" : false} onCheckedChange={(on) => setSelected(on ? rows.map((r) => r.id) : [])} />
          </TableHead>
          <TableHead>Claim number</TableHead>
          {show("member") && <TableHead>Member</TableHead>}
          {show("benefit") && <TableHead>Benefit</TableHead>}
          {show("district") && <TableHead>District</TableHead>}
          {show("submitted") && <TableHead>Submitted on</TableHead>}
          {show("status") && <TableHead>Status</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((c) => {
          const on = selected.includes(c.id);
          return (
            <TableRow key={c.id} selected={on}>
              <TableCell>
                <Checkbox size="sm" aria-label={`Select ${c.id}`} checked={on} onCheckedChange={(next) => setSelected((s) => (next ? [...s, c.id] : s.filter((x) => x !== c.id)))} />
              </TableCell>
              <TableCell primary className="tabular-nums">
                {c.id}
              </TableCell>
              {show("member") && <TableCell>{c.member}</TableCell>}
              {show("benefit") && <TableCell>{c.benefit}</TableCell>}
              {show("district") && <TableCell>{c.district}</TableCell>}
              {show("submitted") && <TableCell>{c.submitted}</TableCell>}
              {show("status") && (
                <TableCell>
                  <Badge variant={TONE[c.status]}>{c.status}</Badge>
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
