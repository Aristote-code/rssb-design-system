"use client";

import * as React from "react";
import { CouldNotLoadIllustration, NoClaimsIllustration, NoResultsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { ErrorPage } from "@/registry/ui/error-page";
import { FilterMenu } from "@/registry/ui/filter-bar";
import { SearchField } from "@/registry/ui/search-field";
import { Table, TableBody, TableCaption, TableEmpty, TableHead, TableHeader, TableLoading, TableRow } from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";

const Columns = () => (
  <TableHeader>
    <TableRow>
      <TableHead>Claim</TableHead>
      <TableHead>Member</TableHead>
      <TableHead>Received</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
);

/* Loading: the toolbar and the header stay; Skeleton rows take the body. */
export function ListLoading() {
  return (
    <Table toolbar={<TableToolbar label="Medical claims" title="Medical claims" titleAs="h4" />}>
      <TableCaption visuallyHidden>Medical claims, November 2026</TableCaption>
      <Columns />
      <TableBody>
        <TableLoading label="Loading medical claims" rows={3} />
      </TableBody>
    </Table>
  );
}

/* Nothing yet: the header stays, the EmptyState (size sm, with its drawing) spans the row. */
export function ListEmpty() {
  return (
    <Table toolbar={<TableToolbar label="Medical claims" title="Medical claims" titleAs="h4" />}>
      <TableCaption visuallyHidden>Medical claims sent by health facilities</TableCaption>
      <Columns />
      <TableBody>
        <TableEmpty>
          <EmptyState size="sm" titleAs="h4" media={<NoClaimsIllustration />} title="No claims yet" description="Claims health facilities send for your members appear here." />
        </TableEmpty>
      </TableBody>
    </Table>
  );
}

/* No results: the search keeps its words and the filter stays on, so the person can change them. */
export function ListNoResults() {
  const [query, setQuery] = React.useState("Kamanzi");
  const [status, setStatus] = React.useState<string[]>(["paid"]);
  return (
    <Table
      toolbar={
        <TableToolbar label="Medical claims" title="Medical claims" titleAs="h4">
          <SearchField size="sm" landmark={false} label="Search claims" placeholder="Claim number or member" value={query} onValueChange={setQuery} className="sm:min-w-dialog-sm-width" />
          <FilterMenu label="Status" options={[{ value: "paid", label: "Paid" }, { value: "in-review", label: "In review" }]} value={status} onValueChange={setStatus} />
        </TableToolbar>
      }
    >
      <TableCaption visuallyHidden>Medical claims matching the search</TableCaption>
      <Columns />
      <TableBody>
        <TableEmpty>
          <EmptyState
            size="sm"
            variant="no-results"
            titleAs="h4"
            media={<NoResultsIllustration />}
            title={`No paid claims match "${query}"`}
            description="Check the spelling, or clear the search and the filter."
            actions={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery("");
                  setStatus([]);
                }}
              >
                Clear search and filter
              </Button>
            }
          />
        </TableEmpty>
      </TableBody>
    </Table>
  );
}

/* Could not load: say so, keep the frame, offer Try again. Never "No claims" for a failed load. */
export function ListError() {
  return (
    <Table toolbar={<TableToolbar label="Medical claims" title="Medical claims" titleAs="h4" />}>
      <TableCaption visuallyHidden>Medical claims</TableCaption>
      <Columns />
      <TableBody>
        <TableEmpty>
          <EmptyState
            size="sm"
            variant="error"
            titleAs="h4"
            media={<CouldNotLoadIllustration />}
            title="Claims could not load"
            description="Your claims are safe. Check your connection and try again."
            actions={<Button variant="secondary" leadingIcon="refresh">Try again</Button>}
          />
        </TableEmpty>
      </TableBody>
    </Table>
  );
}

/* No access: the list is not theirs to see. The error takes the main region inside the shell. */
export function ListNoAccess() {
  return (
    <ErrorPage
      inShell
      titleAs="h2"
      kind="forbidden"
      description="Medical claims are for the claims team. Ask your manager if you need them."
      actions={
        <Button asChild>
          <a href="#dashboard">Go to the dashboard</a>
        </Button>
      }
    />
  );
}
