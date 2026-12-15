"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { SelectionBar } from "@/registry/ui/selection-bar";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/registry/ui/table";
import { Link } from "@/registry/ui/link";

const CLAIMS = [
  { id: "CLM-2026-0142", patient: "Uwase Aline", amount: 184_500, status: "Submitted" },
  { id: "CLM-2026-0128", patient: "Habimana Eric", amount: 37_800, status: "Paid" },
  { id: "CLM-2026-0117", patient: "Uwase Aline", amount: 92_000, status: "Needs documents" },
];

export function ClaimBulkActions() {
  const [chosen, setChosen] = React.useState("");
  const selection = useTableSelection(CLAIMS.map((c) => c.id));
  const choose = (what: string) => () => setChosen(`${what} (${selection.selected.join(", ")})`);
  return (
    <div className="grid gap-8">
      <Table>
        <TableCaption visuallyHidden>Claims you submitted</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>
              <TableSelectAll selection={selection} label="claims" />
            </TableHead>
            <TableHead>Claim</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead align="end">Amount (RWF)</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {CLAIMS.map((c) => (
            <TableRow key={c.id} selected={selection.isSelected(c.id)}>
              <TableCell>
                <TableSelectRow selection={selection} value={c.id} label={`claim ${c.id}`} />
              </TableCell>
              <TableCell primary>
                <Link variant="cell" href={`#${c.id}`}>
                  {c.id}
                </Link>
              </TableCell>
              <TableCell>{c.patient}</TableCell>
              <TableCell align="end">{c.amount.toLocaleString("en-US")}</TableCell>
              <TableCell>
                <Badge variant={c.status === "Paid" ? "success" : c.status === "Needs documents" ? "warning" : "primary"}>{c.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <SelectionBar
        label="Selected claims"
        count={selection.count}
        onClear={selection.clear}
        actions={[
          { id: "receipts", label: "Download receipts", icon: "document-download", onSelect: choose("Download receipts") },
          { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: choose("Delete (opens the Delete claims? confirmation)") },
        ]}
      />
      <p role="status" className="min-h-control-sm-height text-caption-regular text-secondary">
        {chosen ? `Chosen: ${chosen}` : ""}
      </p>
    </div>
  );
}
