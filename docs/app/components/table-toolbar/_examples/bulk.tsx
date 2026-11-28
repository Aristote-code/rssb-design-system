"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";

const EMPLOYEES = [
  { id: "1199780012345671", name: "Uwase Aline", category: "Permanent", salary: "450,000" },
  { id: "1198870023456782", name: "Habimana Eric", category: "Permanent", salary: "380,000" },
  { id: "1200080034567893", name: "Mukamana Grace", category: "Casual", salary: "120,000" },
  { id: "1199270045678904", name: "Niyonzima Jean", category: "Contract", salary: "260,000" },
];

export function EmployeesBulk() {
  const [selected, setSelected] = React.useState(["1198870023456782", "1200080034567893"]);
  const all = selected.length === EMPLOYEES.length;
  return (
    <Table
      toolbar={
        <TableToolbar
          label="Employees"
          title="Employees"
          count="4 employees"
          selectedCount={selected.length}
          onClearSelection={() => setSelected([])}
          bulkActions={
            <>
              <Button size="sm" variant="outline">
                Declare for November
              </Button>
              <Button size="sm" variant="destructive" leadingIcon="user-remove">
                Mark as left
              </Button>
            </>
          }
        >
          <Button size="sm" variant="outline" leadingIcon="user-add" className="ms-auto">
            Add employee
          </Button>
        </TableToolbar>
      }
    >
      <TableCaption visuallyHidden>Employees</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox size="sm" aria-label="Select all employees" checked={all ? true : selected.length ? "indeterminate" : false} onCheckedChange={(on) => setSelected(on ? EMPLOYEES.map((e) => e.id) : [])} />
          </TableHead>
          <TableHead>Name</TableHead>
          <TableHead>National ID</TableHead>
          <TableHead>Category</TableHead>
          <TableHead align="end">Gross salary (RWF)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {EMPLOYEES.map((e) => {
          const on = selected.includes(e.id);
          return (
            <TableRow key={e.id} selected={on}>
              <TableCell>
                <Checkbox size="sm" aria-label={`Select ${e.name}`} checked={on} onCheckedChange={(next) => setSelected((s) => (next ? [...s, e.id] : s.filter((x) => x !== e.id)))} />
              </TableCell>
              <TableCell primary>{e.name}</TableCell>
              <TableCell className="tabular-nums">{e.id}</TableCell>
              <TableCell>{e.category}</TableCell>
              <TableCell align="end" className="tabular-nums">
                {e.salary}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
