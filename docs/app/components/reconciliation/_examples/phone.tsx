"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const DEPENDANTS = [
  { name: "Ishimwe Grace", born: "2012", widow: "Claimed", brother: "Claimed", register: "Child", same: true },
  { name: "Mugisha Eric", born: "2015", widow: "Claimed", brother: "Not claimed", register: "Child", same: false },
  { name: "Uwera Alice", born: "1958", widow: "Not claimed", brother: "Claimed", register: "Not listed", same: false },
];

/* L4 comparing applicants on a phone: two survivors claim for the same person's dependants. The
   Table stacks, one card per dependant, each with what each applicant said, the civil register and
   a word for the result. The decision stays in the sticky footer. */
export function SurvivorsComparePhone() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" backHref="#case" backLabel="Case SRV-2026-0031" title="Compare the two claims" description="Survivors' benefit for the late Habimana Joseph." />
      <Alert variant="warning" title="The claims list different dependants">
        Check each one against the civil register.
      </Alert>
      <Table responsive="stack">
        <TableCaption visuallyHidden>Dependants claimed by each applicant</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Dependant</TableHead>
            <TableHead>Mukamana Rose (widow)</TableHead>
            <TableHead>Habimana Paul (brother)</TableHead>
            <TableHead>Civil register</TableHead>
            <TableHead>Compared</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {DEPENDANTS.map((d) => (
            <TableRow key={d.name}>
              <TableCell primary>{`${d.name}, born ${d.born}`}</TableCell>
              <TableCell>{d.widow}</TableCell>
              <TableCell>{d.brother}</TableCell>
              <TableCell>{d.register}</TableCell>
              <TableCell>{d.same ? <Badge variant="neutral" showIcon>Same</Badge> : <Badge variant="warning" showIcon>Differs</Badge>}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ActionFooter position="sticky" start={<p role="status" className="m-0 text-caption-medium text-secondary">2 of 3 dependants differ</p>}>
        <Button variant="outline">Ask for documents</Button>
        <Button>Decide dependants</Button>
      </ActionFooter>
    </div>
  );
}
