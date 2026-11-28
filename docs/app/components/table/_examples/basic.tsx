import { Badge } from "@/registry/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const CONTRIBUTIONS = [
  { period: "November 2026", employees: 42, due: 3_865_200, paidOn: "10 Nov 2026", status: "Paid" },
  { period: "October 2026", employees: 41, due: 3_772_600, paidOn: "9 Oct 2026", status: "Paid" },
  { period: "September 2026", employees: 41, due: 3_772_600, paidOn: "15 Sep 2026", status: "Paid late" },
  { period: "August 2026", employees: 39, due: 3_588_000, paidOn: "8 Aug 2026", status: "Paid" },
];

export function ContributionHistory() {
  return (
    <Table>
      <TableCaption>Contributions declared in 2026</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Period</TableHead>
          <TableHead align="end">Employees</TableHead>
          <TableHead align="end">Amount due (RWF)</TableHead>
          <TableHead>Paid on</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {CONTRIBUTIONS.map((c) => (
          <TableRow key={c.period}>
            <TableCell>{c.period}</TableCell>
            <TableCell align="end">{c.employees}</TableCell>
            <TableCell align="end">{c.due.toLocaleString("en-US")}</TableCell>
            <TableCell>{c.paidOn}</TableCell>
            <TableCell>
              <Badge variant={c.status === "Paid" ? "success" : "warning"}>{c.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
