"use client";
import { CouldNotLoadIllustration } from "@/registry/illustrations";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { Table, TableBody, TableCaption, TableCell, TableEmpty, TableHead, TableHeader, TableLoading, TableRow } from "@/registry/ui/table";

const CASES = [
  { id: "OH-2026-0411", member: "Habimana Eric", benefit: "Funeral grant", amount: 150_000, status: "In review" },
  { id: "OH-2026-0398", member: "Mukamana Grace", benefit: "Survivor's pension", amount: 96_400, status: "Approved" },
  { id: "OH-2026-0387", member: "Niyonzima Jean", benefit: "Invalidity pension", amount: 128_900, status: "In review" },
];

export function BenefitsError() {
  const [phase, setPhase] = React.useState<"error" | "loading" | "loaded">("error");
  function tryAgain() {
    setPhase("loading");
    // A real product calls the server again here; this example succeeds after a second.
    setTimeout(() => setPhase("loaded"), 1000);
  }
  return (
    <Table>
      <TableCaption visuallyHidden>Benefits to review</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Case</TableHead>
          <TableHead>Member</TableHead>
          <TableHead>Benefit</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {phase === "error" ? (
          <TableEmpty>
            <EmptyState media={<CouldNotLoadIllustration />}
              size="sm"
              variant="error"
              titleAs="h3"
              title="We couldn't load benefits"
              description="Check your connection and try again."
              actions={
                <Button variant="secondary" leadingIcon="refresh" onClick={tryAgain}>
                  Try again
                </Button>
              }
            />
          </TableEmpty>
        ) : phase === "loading" ? (
          <TableLoading label="Loading benefits to review" rows={3} />
        ) : (
          CASES.map((c) => (
            <TableRow key={c.id}>
              <TableCell primary>{c.id}</TableCell>
              <TableCell>{c.member}</TableCell>
              <TableCell>{c.benefit}</TableCell>
              <TableCell align="end">{c.amount.toLocaleString("en-US")}</TableCell>
              <TableCell>
                <Badge variant={c.status === "Approved" ? "success" : "primary"}>{c.status}</Badge>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
