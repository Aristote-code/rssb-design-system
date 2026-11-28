"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { FilterBar, FilterMenu, type FilterOption } from "@/registry/ui/filter-bar";
import { SearchField } from "@/registry/ui/search-field";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableToolbar, TableToolbarActions } from "@/registry/ui/table-toolbar";

const INVOICES = [
  { id: "INV-0931", facility: "Kibagabaga Hospital", month: "October 2026", amount: "4,812,500", status: "Submitted" },
  { id: "INV-0927", facility: "Remera Health Centre", month: "October 2026", amount: "612,000", status: "Paid" },
  { id: "INV-0918", facility: "Kibagabaga Hospital", month: "September 2026", amount: "5,104,200", status: "Paid" },
];
const STATUSES: FilterOption[] = [
  { value: "Submitted", label: "Submitted" },
  { value: "Paid", label: "Paid" },
  { value: "Returned", label: "Returned" },
];
const MONTHS: FilterOption[] = [
  { value: "October 2026", label: "October 2026" },
  { value: "September 2026", label: "September 2026" },
];

export function FacilityInvoices() {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<string[]>(["Paid"]);
  const [month, setMonth] = React.useState<string[]>([]);
  const rows = INVOICES.filter((i) => (!query || i.id.toLowerCase().includes(query.toLowerCase())) && (!status.length || status.includes(i.status)) && (!month.length || month.includes(i.month)));
  return (
    <Table
      toolbar={
        <TableToolbar label="Invoices" title="Invoices" count={`${rows.length} invoices`}>
          <SearchField size="sm" landmark={false} label="Search invoices" placeholder="Invoice number" value={query} onValueChange={setQuery} className="min-w-0 flex-1" />
          <FilterBar
            label="Filter invoices"
            activeCount={status.length + month.length}
            onClearAll={() => {
              setStatus([]);
              setMonth([]);
            }}
          >
            <FilterMenu label="Status" options={STATUSES} value={status} onValueChange={setStatus} />
            <FilterMenu label="Month" selection="single" options={MONTHS} value={month} onValueChange={setMonth} />
          </FilterBar>
          <TableToolbarActions>
            <Button size="sm" leadingIcon="add">
              New invoice
            </Button>
          </TableToolbarActions>
        </TableToolbar>
      }
    >
      <TableCaption visuallyHidden>Invoices sent to RSSB</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Facility</TableHead>
          <TableHead>Month</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((i) => (
          <TableRow key={i.id}>
            <TableCell primary>{i.id}</TableCell>
            <TableCell>{i.facility}</TableCell>
            <TableCell>{i.month}</TableCell>
            <TableCell align="end" className="tabular-nums">
              {i.amount}
            </TableCell>
            <TableCell>{i.status}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
