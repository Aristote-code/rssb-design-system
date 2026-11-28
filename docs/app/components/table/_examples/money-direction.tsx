import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const MOVEMENTS = [
  { date: "25 Nov 2026", description: "Pension payment, November", amount: 221_040 },
  { date: "12 Nov 2026", description: "Recovery of overpayment", amount: -18_500 },
  { date: "25 Oct 2026", description: "Pension payment, October", amount: 221_040 },
  { date: "3 Oct 2026", description: "Arrears, July to September", amount: 19_320 },
];

export function StatementMovements() {
  return (
    <Table>
      <TableCaption>Statement, October and November 2026</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Description</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {MOVEMENTS.map((m) => (
          <TableRow key={m.date + m.description}>
            <TableCell>{m.date}</TableCell>
            <TableCell>{m.description}</TableCell>
            {/* The sign carries the direction; colour is never the only cue. */}
            <TableCell align="end">{(m.amount < 0 ? "−" : "+") + Math.abs(m.amount).toLocaleString("en-US")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
