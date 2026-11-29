import { ScrollArea } from "@/registry/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PEOPLE = ["Uwase Mutoni", "Mugisha Eric", "Ingabire Alice", "Habimana Jean", "Niyonsaba Claire", "Kamanzi Paul", "Mukamana Grace", "Uwimana Diane"];

/* A year of contributions per employee: wider and taller than the box, it scrolls both ways. */
export function YearGrid() {
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea orientation="both" aria-label="Contributions in 2026" className="max-h-menu-max-height">
        <Table aria-label="Pension contributions in 2026, RWF thousands">
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              {MONTHS.map((m) => (
                <TableHead key={m} align="end">
                  {m}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {PEOPLE.map((p, i) => (
              <TableRow key={p}>
                <TableCell className="whitespace-nowrap">{p}</TableCell>
                {MONTHS.map((m) => (
                  <TableCell key={m} align="end">
                    {18 + i * 2}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}
