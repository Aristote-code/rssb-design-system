import { Badge } from "@/registry/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const PAYMENTS = [
  { ref: "PAY-2026-11-0093", employer: "Umucyo Builders Ltd", tin: "102345678", period: "October 2026", due: 3_772_600, paid: 3_772_600, channel: "Bank of Kigali", date: "9 Nov 2026", status: "Paid" },
  { ref: "PAY-2026-11-0088", employer: "Kigali Fresh Foods", tin: "107654321", period: "October 2026", due: 1_204_800, paid: 600_000, channel: "MTN Mobile Money", date: "15 Nov 2026", status: "Part paid" },
  { ref: "PAY-2026-11-0071", employer: "Inyange Transport", tin: "109876543", period: "October 2026", due: 2_480_000, paid: 0, channel: "—", date: "—", status: "Overdue" },
];

export function EmployerPaymentsScroll() {
  return (
    <Table density="compact">
      <TableCaption>Employer payments, October 2026</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Reference</TableHead>
          <TableHead>Employer</TableHead>
          <TableHead>TIN</TableHead>
          <TableHead>Period</TableHead>
          <TableHead align="end">Due (RWF)</TableHead>
          <TableHead align="end">Paid (RWF)</TableHead>
          <TableHead>Channel</TableHead>
          <TableHead>Paid on</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {PAYMENTS.map((p) => (
          <TableRow key={p.ref}>
            <TableCell primary>{p.ref}</TableCell>
            <TableCell>{p.employer}</TableCell>
            <TableCell className="tabular-nums">{p.tin}</TableCell>
            <TableCell>{p.period}</TableCell>
            <TableCell align="end">{p.due.toLocaleString("en-US")}</TableCell>
            <TableCell align="end">{p.paid.toLocaleString("en-US")}</TableCell>
            <TableCell>{p.channel}</TableCell>
            <TableCell>{p.date}</TableCell>
            <TableCell>
              <Badge variant={p.status === "Paid" ? "success" : p.status === "Overdue" ? "error" : "warning"}>{p.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
