"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableExpandButton,
  TableExpandedRow,
  TableHead,
  TableHeader,
  TableRow,
  TableRowActions,
  TableSelectAll,
  TableSelectRow,
  useTableSelection,
  useTableSort,
} from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";

type Claim = {
  id: string;
  member: string;
  facility: string;
  submitted: Date;
  amount: number;
  status: "In review" | "Changes requested" | "Approved";
  items: [string, number][];
};

const CLAIMS: Claim[] = [
  { id: "CLM-2026-0142", member: "Uwase Aline", facility: "Kibagabaga District Hospital", submitted: new Date(2026, 10, 20), amount: 184_500, status: "In review", items: [["Consultation", 12_000], ["Laboratory tests", 46_500], ["Medicines", 126_000]] },
  { id: "CLM-2026-0139", member: "Habimana Eric", facility: "Muhima District Hospital", submitted: new Date(2026, 10, 19), amount: 92_000, status: "Changes requested", items: [["Consultation", 12_000], ["X-ray", 80_000]] },
  { id: "CLM-2026-0131", member: "Mukamana Grace", facility: "Remera Health Centre", submitted: new Date(2026, 10, 17), amount: 37_800, status: "In review", items: [["Consultation", 8_000], ["Medicines", 29_800]] },
  { id: "CLM-2026-0127", member: "Niyonzima Jean", facility: "Kibagabaga District Hospital", submitted: new Date(2026, 10, 16), amount: 412_300, status: "Approved", items: [["Surgery", 350_000], ["Ward, 2 nights", 40_000], ["Medicines", 22_300]] },
  { id: "CLM-2026-0118", member: "Ingabire Diane", facility: "Muhima District Hospital", submitted: new Date(2026, 10, 14), amount: 64_250, status: "In review", items: [["Maternity check-up", 24_250], ["Ultrasound", 40_000]] },
  { id: "CLM-2026-0109", member: "Mugisha Patrick", facility: "Remera Health Centre", submitted: new Date(2026, 10, 12), amount: 18_900, status: "In review", items: [["Consultation", 8_000], ["Medicines", 10_900]] },
  { id: "CLM-2026-0102", member: "Uwimana Claudine", facility: "Kibagabaga District Hospital", submitted: new Date(2026, 10, 10), amount: 136_700, status: "Changes requested", items: [["Physiotherapy, 6 sessions", 136_700]] },
  { id: "CLM-2026-0095", member: "Nshimiyimana Eric", facility: "Muhima District Hospital", submitted: new Date(2026, 10, 7), amount: 51_400, status: "Approved", items: [["Consultation", 12_000], ["Laboratory tests", 39_400]] },
  { id: "CLM-2026-0088", member: "Umutoni Sandrine", facility: "Remera Health Centre", submitted: new Date(2026, 10, 5), amount: 22_600, status: "In review", items: [["Dental care", 22_600]] },
  { id: "CLM-2026-0081", member: "Kayitesi Josiane", facility: "Kibagabaga District Hospital", submitted: new Date(2026, 10, 3), amount: 98_000, status: "In review", items: [["Consultation", 12_000], ["CT scan", 86_000]] },
];

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const rwf = (n: number) => n.toLocaleString("en-US");
const badge = { "In review": "primary", "Changes requested": "warning", Approved: "success" } as const;

/* The claims officer's review queue: sticky header, sortable columns, selection with the bulk bar,
   a detail panel per claim and the row menu on the more Button and on a right-click. */
export function ClaimsReviewQueue() {
  const { rows, sortProps } = useTableSort(CLAIMS, {
    columns: { member: (c) => c.member, submitted: (c) => c.submitted, amount: (c) => c.amount },
    initial: { column: "submitted", direction: "descending" },
    firstDirection: { submitted: "descending", amount: "descending" },
  });
  const selection = useTableSelection(rows.map((c) => c.id));
  const [open, setOpen] = React.useState<string[]>([]);
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const busy = selection.count > 0;

  return (
    <Table
      density="compact"
      stickyHeader
      toolbar={
        <TableToolbar
          label="Claims to review"
          title="Claims to review"
          titleAs="h3"
          count={`${CLAIMS.length} claims`}
          selectedCount={selection.count}
          onClearSelection={selection.clear}
          bulkActions={
            <>
              <Button size="sm" variant="outline" leadingIcon="user-tick">
                Assign to me
              </Button>
              <Button size="sm" variant="outline" leadingIcon="export">
                Export selected
              </Button>
            </>
          }
        />
      }
    >
      <TableCaption visuallyHidden>Claims review queue, November 2026</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <TableSelectAll selection={selection} label="claims" />
          </TableHead>
          <TableHead>
            <span className="sr-only">Details</span>
          </TableHead>
          <TableHead>Claim</TableHead>
          <TableHead {...sortProps("member")}>Member</TableHead>
          <TableHead {...sortProps("submitted")}>Submitted</TableHead>
          <TableHead align="end" {...sortProps("amount")}>
            Amount (RWF)
          </TableHead>
          <TableHead>Status</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((c) => {
          const expanded = open.includes(c.id);
          const panel = `review-${c.id}`;
          return (
            <React.Fragment key={c.id}>
              <TableRow selected={selection.isSelected(c.id)}>
                <TableCell>
                  <TableSelectRow selection={selection} value={c.id} label={`claim ${c.id}`} />
                </TableCell>
                <TableCell>
                  <TableExpandButton label={`claim ${c.id}`} expanded={expanded} controls={panel} onClick={() => toggle(c.id)} />
                </TableCell>
                <TableCell primary>
                  <a href={`#${c.id}`} className="rounded-sm text-caption-medium text-link underline hover:text-link-hover focus-visible:focus-ring">
                    {c.id}
                  </a>
                </TableCell>
                <TableCell>{c.member}</TableCell>
                <TableCell>{date.format(c.submitted)}</TableCell>
                <TableCell align="end">{rwf(c.amount)}</TableCell>
                <TableCell>
                  <Badge variant={badge[c.status]}>{c.status}</Badge>
                </TableCell>
                <TableCell>
                  <TableRowActions label={`claim ${c.id}`} contextMenu disabled={busy}>
                    <DropdownMenuItem leadingIcon="tick-circle">Approve claim</DropdownMenuItem>
                    <DropdownMenuItem leadingIcon="message-text">Request changes</DropdownMenuItem>
                    <DropdownMenuItem leadingIcon="user-tick">Assign to me</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" leadingIcon="close-circle">
                      Reject claim
                    </DropdownMenuItem>
                  </TableRowActions>
                </TableCell>
              </TableRow>
              <TableExpandedRow id={panel} expanded={expanded}>
                <div className="grid gap-16 sm:grid-cols-[1fr_2fr]">
                  <dl className="grid content-start gap-12">
                    <div className="grid gap-4">
                      <dt className="text-caption-regular text-secondary">Health facility</dt>
                      <dd className="text-caption-medium text-primary">{c.facility}</dd>
                    </div>
                    <div className="grid gap-4">
                      <dt className="text-caption-regular text-secondary">Member</dt>
                      <dd className="text-caption-medium text-primary">{c.member}</dd>
                    </div>
                  </dl>
                  <div className="grid content-start gap-8">
                    <p className="text-caption-bold text-primary">Billed items</p>
                    <dl className="grid">
                      {c.items.map(([item, amount]) => (
                        <div key={item} className="flex justify-between gap-16 border-b border-default py-4 last:border-b-0">
                          <dt className="text-caption-regular text-primary">{item}</dt>
                          <dd className="text-caption-regular tabular-nums text-primary">{rwf(amount)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </TableExpandedRow>
            </React.Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}
