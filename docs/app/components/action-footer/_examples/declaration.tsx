import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { ScrollArea } from "@/registry/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const ROWS = [
  ["Uwase Mutoni", "450,000", "27,000"],
  ["Mugisha Eric", "380,000", "22,800"],
  ["Ingabire Alice", "520,000", "31,200"],
  ["Habimana Jean", "300,000", "18,000"],
  ["Niyonsaba Claire", "410,000", "24,600"],
  ["Kamanzi Paul", "610,000", "36,600"],
  ["Mukamana Grace", "275,000", "16,500"],
];

/* Employer: the monthly declaration; the total due stays beside Submit while the list scrolls. */
export function MonthlyDeclaration() {
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea aria-label="November 2026 declaration" fade={false} className="max-h-menu-max-height">
        <Table aria-label="Employees declared for November 2026">
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead align="end">Gross salary (RWF)</TableHead>
              <TableHead align="end">Pension (RWF)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map(([name, gross, pension]) => (
              <TableRow key={name}>
                <TableCell>{name}</TableCell>
                <TableCell align="end">{gross}</TableCell>
                <TableCell align="end">{pension}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <ActionFooter position="sticky" start={<span className="text-caption-bold text-primary">Total due: RWF 176,700</span>}>
          <Button variant="outline">Save draft</Button>
          <Button>Submit declaration</Button>
        </ActionFooter>
      </ScrollArea>
    </div>
  );
}
