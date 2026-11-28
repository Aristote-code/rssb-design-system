"use client";

import { Badge } from "@/registry/ui/badge";
import { Pagination, PaginationSummary } from "@/registry/ui/pagination";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableNoValue, TableRow } from "@/registry/ui/table";

const COTISATIONS = [
  { periode: "Novembre 2026", montant: 3_865_200, payeLe: "10 nov. 2026", statut: "Payée" },
  { periode: "Octobre 2026", montant: 3_772_600, payeLe: "9 oct. 2026", statut: "Payée" },
  { periode: "Septembre 2026", montant: 3_772_600, payeLe: null, statut: "En retard" },
];

export function ContributionsInFrench() {
  return (
    <div lang="fr">
      <Table
        text={{ none: "Aucune", moreActions: (row) => `Autres actions pour ${row}` }}
        footer={
          <>
            <PaginationSummary page={1} pageSize={3} total={36} text={{ range: (from, to, total) => `${from}–${to} sur ${total}` }} />
            <Pagination
              page={1}
              pageCount={12}
              getHref={(p) => `?page=${p}#translated`}
              label="Pages des cotisations"
              text={{ previous: "Précédent", next: "Suivant", page: (p) => `Page ${p}`, pageOf: (p, c) => `Page ${p} sur ${c}` }}
              className="w-full"
            />
          </>
        }
      >
        <TableCaption visuallyHidden>Cotisations déclarées</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Période</TableHead>
            <TableHead align="end">Montant dû (RWF)</TableHead>
            <TableHead>Payée le</TableHead>
            <TableHead>Statut</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {COTISATIONS.map((c) => (
            <TableRow key={c.periode}>
              <TableCell>{c.periode}</TableCell>
              <TableCell align="end">{c.montant.toLocaleString("en-US")}</TableCell>
              <TableCell>{c.payeLe ?? <TableNoValue />}</TableCell>
              <TableCell>
                <Badge variant={c.statut === "Payée" ? "success" : "error"}>{c.statut}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
