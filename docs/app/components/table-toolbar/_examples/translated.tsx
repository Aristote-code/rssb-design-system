"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { SearchField } from "@/registry/ui/search-field";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableColumnsMenu, TableToolbar, TableToolbarActions, type TableColumn } from "@/registry/ui/table-toolbar";

const ROWS = [
  { id: "a", name: "Uwase Aline", benefit: "Pension de vieillesse" },
  { id: "b", name: "Habimana Eric", benefit: "Congé de maternité" },
];
const fr = { selected: (n: number) => `${n} sélectionné${n > 1 ? "s" : ""}`, clearSelection: "Effacer la sélection", columns: "Colonnes" };

export function ToolbarInFrench() {
  const [selected, setSelected] = React.useState(["a"]);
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
            selectedCount={selected.length}
            onClearSelection={() => setSelected([])}
            bulkActions={
              <Button size="sm" variant="outline">
                M&apos;attribuer les demandes
              </Button>
            }
            text={fr}
          >
            <SearchField size="sm" landmark={false} label="Rechercher des demandes" placeholder="Numéro ou nom du membre" className="min-w-0 flex-1" />
            <TableToolbarActions>
              <TableColumnsMenu columns={columns} onColumnsChange={setColumns} text={fr} />
            </TableToolbarActions>
          </TableToolbar>
        }
      >
        <TableCaption visuallyHidden>Demandes de prestations</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Checkbox size="sm" aria-label="Tout sélectionner" checked={selected.length === ROWS.length ? true : selected.length ? "indeterminate" : false} onCheckedChange={(on) => setSelected(on ? ROWS.map((r) => r.id) : [])} />
            </TableHead>
            <TableHead>Membre</TableHead>
            {columns[1].visible && <TableHead>Prestation</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((r) => (
            <TableRow key={r.id} selected={selected.includes(r.id)}>
              <TableCell>
                <Checkbox size="sm" aria-label={`Sélectionner ${r.name}`} checked={selected.includes(r.id)} onCheckedChange={(on) => setSelected((s) => (on ? [...s, r.id] : s.filter((x) => x !== r.id)))} />
              </TableCell>
              <TableCell primary>{r.name}</TableCell>
              {columns[1].visible && <TableCell>{r.benefit}</TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
