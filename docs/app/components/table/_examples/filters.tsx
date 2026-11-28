"use client";
import { NoResultsIllustration } from "@/registry/illustrations";

import * as React from "react";
import { Badge, type BadgeVariant } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { SearchField } from "@/registry/ui/search-field";
import { Select, SelectItem } from "@/registry/ui/select";
import { Table, TableBody, TableCaption, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

type Status = "Pending" | "In review" | "Changes requested" | "Approved";
const TONE: Record<Status, BadgeVariant> = { Pending: "neutral", "In review": "primary", "Changes requested": "warning", Approved: "success" };
const APPLICATIONS: { id: string; name: string; benefit: string; submitted: string; status: Status }[] = [
  { id: "PA-2026-01042", name: "Uwase Aline", benefit: "Old age pension", submitted: "28 Nov 2026", status: "Pending" },
  { id: "PA-2026-01041", name: "Habimana Eric", benefit: "Invalidity pension", submitted: "27 Nov 2026", status: "In review" },
  { id: "PA-2026-01039", name: "Mukamana Grace", benefit: "Survivor's pension", submitted: "25 Nov 2026", status: "Changes requested" },
  { id: "PA-2026-01036", name: "Niyonzima Jean", benefit: "Old age pension", submitted: "21 Nov 2026", status: "Approved" },
  { id: "PA-2026-01031", name: "Ingabire Diane", benefit: "Old age pension", submitted: "17 Nov 2026", status: "In review" },
];

export function ApplicationsWithFilters() {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [benefit, setBenefit] = React.useState("all");
  const q = query.trim().toLowerCase();
  const rows = APPLICATIONS.filter(
    (a) => (!q || a.id.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)) && (status === "all" || a.status === status) && (benefit === "all" || a.benefit === benefit),
  );
  const clear = () => {
    setQuery("");
    setStatus("all");
    setBenefit("all");
  };

  return (
    <section aria-labelledby="applications-title" className="grid gap-16">
      <h2 id="applications-title" className="text-heading-4 text-primary">
        Pension applications
      </h2>
      <div className="grid items-end gap-12 sm:grid-cols-2 lg:grid-cols-4">
        <SearchField label="Search applications" hideLabel={false} placeholder="Application no. or name" landmark={false} value={query} onValueChange={setQuery} className="sm:col-span-2" />
        <Select label="Status" hideNecessity value={status} onValueChange={setStatus}>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="Pending">Pending</SelectItem>
          <SelectItem value="In review">In review</SelectItem>
          <SelectItem value="Changes requested">Changes requested</SelectItem>
          <SelectItem value="Approved">Approved</SelectItem>
        </Select>
        <Select label="Benefit" hideNecessity value={benefit} onValueChange={setBenefit}>
          <SelectItem value="all">All benefits</SelectItem>
          <SelectItem value="Old age pension">Old age pension</SelectItem>
          <SelectItem value="Invalidity pension">Invalidity pension</SelectItem>
          <SelectItem value="Survivor's pension">Survivor&apos;s pension</SelectItem>
        </Select>
      </div>
      <p role="status" className="sr-only">
        {rows.length === 1 ? "1 application" : `${rows.length} applications`}
      </p>
      <Table>
        <TableCaption visuallyHidden>Pension applications matching the filters</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Application no.</TableHead>
            <TableHead>Applicant</TableHead>
            <TableHead>Benefit</TableHead>
            <TableHead>Submitted on</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty>
              <EmptyState media={<NoResultsIllustration />}
                size="sm"
                variant="no-results"
                titleAs="h3"
                title="No applications match these filters"
                description="Remove a filter or search for another name."
                actions={
                  <Button variant="secondary" onClick={clear}>
                    Clear filters
                  </Button>
                }
              />
            </TableEmpty>
          ) : (
            rows.map((a) => (
              <TableRow key={a.id}>
                <TableCell primary>
                  <a href={`#${a.id}`} className="rounded-sm text-caption-medium text-link underline hover:text-link-hover focus-visible:focus-ring">
                    {a.id}
                  </a>
                </TableCell>
                <TableCell>{a.name}</TableCell>
                <TableCell>{a.benefit}</TableCell>
                <TableCell>{a.submitted}</TableCell>
                <TableCell>
                  <Badge variant={TONE[a.status]}>{a.status}</Badge>
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm">
                    Review
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </section>
  );
}
