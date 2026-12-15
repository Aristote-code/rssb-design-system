"use client";

import * as React from "react";
import { SearchField } from "@/registry/ui/search-field";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableColumnsMenu, TableToolbar, TableToolbarActions, type TableColumn } from "@/registry/ui/table-toolbar";

const ROWS = [
  { id: "a", name: "Uwase Aline", benefit: "Pension de vieillesse" },
  { id: "b", name: "Habimana Eric", benefit: "Congé de maternité" },
];
const fr = { columns: "Colonnes" };

export function ToolbarInFrench() {
  const [columns, setColumns] = React.useState<TableColumn[]>([
    { id: "name", label: "Membre", visible: true, required: true },
    { id: "benefit", label: "Prestation", visible: true },
  ]);
  return (
    <div lang="fr">
      <Table
        toolbar={
          <TableToolbar
            label="Demandes"
            title="Demandes de prestations"
          >
            <SearchField size="sm" landmark={false} label="Rechercher des demandes" placeholder="Numéro ou nom du membre" />
            <TableToolbarActions>
              <TableColumnsMenu columns={columns} onColumnsChange={setColumns} text={fr} />
            </TableToolbarActions>
          </TableToolbar>
        }
      >
        <TableCaption visuallyHidden>Demandes de prestations</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Membre</TableHead>
            {columns[1].visible && <TableHead>Prestation</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((r) => (
            <TableRow key={r.id}>
              <TableCell primary>{r.name}</TableCell>
              {columns[1].visible && <TableCell>{r.benefit}</TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
