"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/registry/ui/table";
import { SelectionBar } from "@/registry/ui/selection-bar";
import { TableToolbar } from "@/registry/ui/table-toolbar";

const EMPLOYEES = [
  { id: "1199780012345671", name: "Uwase Aline", category: "Permanent", status: "Declared" },
  { id: "1198870023456782", name: "Habimana Eric", category: "Permanent", status: "Declared" },
  { id: "1200080034567893", name: "Mukamana Grace", category: "Casual", status: "Not declared" },
  { id: "1199270045678904", name: "Niyonzima Jean", category: "Contract", status: "Declared" },
  { id: "1199580056789015", name: "Ingabire Diane", category: "Casual", status: "Not declared" },
];

export function EmployeesSelection() {
  const selection = useTableSelection(EMPLOYEES.map((e) => e.id));

  return (
    <>
    <Table
      toolbar={
        <TableToolbar label="Employees" title="Employees" count="5 employees">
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
            <TableSelectAll selection={selection} label="employees" />
          </TableHead>
          <TableHead>Name</TableHead>
          <TableHead>National ID</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>November</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {EMPLOYEES.map((e) => (
          <TableRow key={e.id} selected={selection.isSelected(e.id)}>
            <TableCell>
              <TableSelectRow selection={selection} value={e.id} label={e.name} />
            </TableCell>
            <TableCell primary>{e.name}</TableCell>
            <TableCell className="tabular-nums">{e.id}</TableCell>
            <TableCell>{e.category}</TableCell>
            <TableCell>
              <Badge variant={e.status === "Declared" ? "success" : "warning"}>{e.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    <SelectionBar
      label="Selected employees"
      count={selection.count}
      onClear={selection.clear}
      actions={[{ id: "declare", label: "Declare for November", icon: "document-text", onSelect: () => {} }]}
    />
    </>
  );
}
