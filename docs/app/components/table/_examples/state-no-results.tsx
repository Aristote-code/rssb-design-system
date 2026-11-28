"use client";
import { NoResultsIllustration } from "@/registry/illustrations";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { SearchField } from "@/registry/ui/search-field";
import { Table, TableBody, TableCaption, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const CASES = [
  { id: "OH-2026-0411", member: "Habimana Eric", benefit: "Funeral grant", amount: 150_000 },
  { id: "OH-2026-0398", member: "Mukamana Grace", benefit: "Survivor's pension", amount: 96_400 },
];

export function BenefitsNoResults() {
  const [query, setQuery] = React.useState("OH2607");
  const searchRef = React.useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const rows = CASES.filter((c) => !q || c.id.toLowerCase().includes(q) || c.member.toLowerCase().includes(q));

  return (
    <Table
      toolbar={
        <SearchField
          ref={searchRef}
          label="Search cases"
          placeholder="Case number or member name"
          landmark={false}
          value={query}
          onValueChange={setQuery}
          className="w-full sm:w-auto sm:min-w-dialog-sm-width"
        />
      }
    >
      <TableCaption visuallyHidden>Occupational hazard cases</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Case</TableHead>
          <TableHead>Member</TableHead>
          <TableHead>Benefit</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <TableEmpty>
            <EmptyState media={<NoResultsIllustration />}
              size="sm"
              variant="no-results"
              titleAs="h3"
              title={`No cases match "${query}"`}
              description="Check the case number, or search by the member's name."
              actions={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    searchRef.current?.focus();
                  }}
                >
                  Clear search
                </Button>
              }
            />
          </TableEmpty>
        ) : (
          rows.map((c) => (
            <TableRow key={c.id}>
              <TableCell primary>{c.id}</TableCell>
              <TableCell>{c.member}</TableCell>
              <TableCell>{c.benefit}</TableCell>
              <TableCell align="end">{c.amount.toLocaleString("en-US")}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
