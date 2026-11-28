"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowActions } from "@/registry/ui/table";

const CLAIMS = [
  { id: "CLM-2026-0142", patient: "Uwase Aline", amount: 184_500, status: "Submitted" },
  { id: "CLM-2026-0128", patient: "Habimana Eric", amount: 37_800, status: "Paid" },
  { id: "CLM-2026-0117", patient: "Uwase Aline", amount: 92_000, status: "Needs documents" },
];

export function ClaimRowActions() {
  const [chosen, setChosen] = React.useState("");
  const choose = (what: string) => () => setChosen(what);
  return (
    <div className="grid gap-8">
      <Table>
        <TableCaption visuallyHidden>Claims you submitted</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Claim</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead align="end">Amount (RWF)</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {CLAIMS.map((c) => (
            <TableRow key={c.id}>
              <TableCell primary>
                <a href={`#${c.id}`} className="rounded-sm text-caption-medium text-link underline hover:text-link-hover focus-visible:focus-ring">
                  {c.id}
                </a>
              </TableCell>
              <TableCell>{c.patient}</TableCell>
              <TableCell align="end">{c.amount.toLocaleString("en-US")}</TableCell>
              <TableCell>
                <Badge variant={c.status === "Paid" ? "success" : c.status === "Needs documents" ? "warning" : "primary"}>{c.status}</Badge>
              </TableCell>
              <TableCell>
                <TableRowActions
                  label={`claim ${c.id}`}
                  primaryAction={
                    c.status === "Needs documents" ? (
                      <Button variant="ghost" size="sm" onClick={choose(`Add documents to ${c.id}`)}>
                        Add documents
                      </Button>
                    ) : undefined
                  }
                >
                  <DropdownMenuItem leadingIcon="eye" onSelect={choose(`View ${c.id}`)}>
                    View claim
                  </DropdownMenuItem>
                  <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={choose(`Download receipt for ${c.id}`)}>
                    Download receipt
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={choose(`Delete ${c.id} (opens the Delete claim? confirmation)`)}>
                    Delete claim
                  </DropdownMenuItem>
                </TableRowActions>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p role="status" className="min-h-control-sm-height text-caption-regular text-secondary">
        {chosen ? `Chosen: ${chosen}` : ""}
      </p>
    </div>
  );
}
