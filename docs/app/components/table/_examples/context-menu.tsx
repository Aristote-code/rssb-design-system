"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowActions } from "@/registry/ui/table";

const FACILITIES = [
  { id: "HF-0311", name: "Kibagabaga District Hospital", district: "Gasabo", claims: 214, status: "Contracted" },
  { id: "HF-0287", name: "Muhima District Hospital", district: "Nyarugenge", claims: 176, status: "Contracted" },
  { id: "HF-0452", name: "Remera Health Centre", district: "Gasabo", claims: 58, status: "Renewal due" },
  { id: "HF-0198", name: "Polyclinique du Plateau", district: "Nyarugenge", claims: 0, status: "Suspended" },
];

export function FacilitiesContextMenu() {
  const [chosen, setChosen] = React.useState("");
  const choose = (what: string) => () => setChosen(what);
  return (
    <div className="grid gap-8">
      <Table density="compact">
        <TableCaption visuallyHidden>Contracted health facilities</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Facility</TableHead>
            <TableHead>District</TableHead>
            <TableHead align="end">Claims this month</TableHead>
            <TableHead>Contract</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {FACILITIES.map((f) => (
            <TableRow key={f.id}>
              <TableCell primary>
                <a href={`#${f.id}`} className="rounded-sm text-caption-medium text-link underline hover:text-link-hover focus-visible:focus-ring">
                  {f.name}
                </a>
              </TableCell>
              <TableCell>{f.district}</TableCell>
              <TableCell align="end">{f.claims}</TableCell>
              <TableCell>
                <Badge variant={f.status === "Contracted" ? "success" : f.status === "Renewal due" ? "warning" : "error"}>{f.status}</Badge>
              </TableCell>
              <TableCell>
                {/* contextMenu: a right-click anywhere on the row opens this same menu at the pointer. */}
                <TableRowActions label={f.name} contextMenu>
                  <DropdownMenuItem leadingIcon="task-square" onSelect={choose(`Review claims from ${f.name}`)}>
                    Review claims
                  </DropdownMenuItem>
                  <DropdownMenuItem leadingIcon="document-download" onSelect={choose(`Download the contract of ${f.name}`)}>
                    Download contract
                  </DropdownMenuItem>
                  <DropdownMenuItem leadingIcon="message-text" onSelect={choose(`Message ${f.name}`)}>
                    Send a message
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={choose(`End the contract of ${f.name} (opens the End contract? confirmation)`)}>
                    End contract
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
