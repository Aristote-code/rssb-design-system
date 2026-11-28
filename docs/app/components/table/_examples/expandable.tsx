"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableExpandButton, TableExpandedRow, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const BENEFICIARIES = [
  {
    id: "BEN-1",
    name: "Uwimana Claudine",
    relation: "Spouse",
    share: 50,
    status: "Verified",
    details: [
      ["National ID", "1 1986 7 0045678 9 04"],
      ["Bank account", "Bank of Kigali, ending 4471"],
      ["Documents", "Marriage certificate, national ID"],
    ],
  },
  {
    id: "BEN-2",
    name: "Iradukunda Kevin",
    relation: "Child",
    share: 25,
    status: "Verified",
    details: [
      ["Date of birth", "4 Mar 2015"],
      ["Guardian", "Uwimana Claudine"],
      ["Documents", "Birth certificate"],
    ],
  },
  {
    id: "BEN-3",
    name: "Ishimwe Gloria",
    relation: "Child",
    share: 25,
    status: "Document missing",
    details: [
      ["Date of birth", "30 Jan 2019"],
      ["Guardian", "Uwimana Claudine"],
      ["Documents", "Birth certificate not received"],
    ],
  },
];

export function SurvivorBeneficiaries() {
  const [open, setOpen] = React.useState<string[]>(["BEN-3"]);
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  return (
    <Table>
      <TableCaption visuallyHidden>Beneficiaries of the survivor's pension</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <span className="sr-only">Details</span>
          </TableHead>
          <TableHead>Beneficiary</TableHead>
          <TableHead>Relationship</TableHead>
          <TableHead align="end">Share (%)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {BENEFICIARIES.map((b) => {
          const expanded = open.includes(b.id);
          const panel = `${b.id}-details`;
          return (
            <React.Fragment key={b.id}>
              <TableRow>
                <TableCell>
                  <TableExpandButton label={b.name} expanded={expanded} controls={panel} onClick={() => toggle(b.id)} />
                </TableCell>
                <TableCell primary>{b.name}</TableCell>
                <TableCell>{b.relation}</TableCell>
                <TableCell align="end">{b.share}</TableCell>
                <TableCell>
                  <Badge variant={b.status === "Verified" ? "success" : "warning"}>{b.status}</Badge>
                </TableCell>
              </TableRow>
              <TableExpandedRow id={panel} expanded={expanded}>
                <dl className="grid gap-16 sm:grid-cols-3">
                  {b.details.map(([term, value]) => (
                    <div key={term} className="grid gap-4">
                      <dt className="text-caption-regular text-secondary">{term}</dt>
                      <dd className="text-caption-medium text-primary">{value}</dd>
                    </div>
                  ))}
                </dl>
              </TableExpandedRow>
            </React.Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}
