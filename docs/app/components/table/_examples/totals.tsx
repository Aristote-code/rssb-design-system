import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const LINES = [
  { item: "Pension (employee 3%)", amount: 1_159_560 },
  { item: "Pension (employer 3%)", amount: 1_159_560 },
  { item: "Occupational hazards (2%)", amount: 773_040 },
  { item: "Maternity leave (0.6%)", amount: 231_912 },
  { item: "Community-based health insurance (0.5%)", amount: 193_260 },
];

export function DeclarationTotals() {
  const total = LINES.reduce((sum, l) => sum + l.amount, 0);
  return (
    <Table>
      <TableCaption>November 2026 declaration</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Contribution</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {LINES.map((l) => (
          <TableRow key={l.item}>
            <TableCell>{l.item}</TableCell>
            <TableCell align="end">{l.amount.toLocaleString("en-US")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total due</TableCell>
          <TableCell align="end">{total.toLocaleString("en-US")}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
