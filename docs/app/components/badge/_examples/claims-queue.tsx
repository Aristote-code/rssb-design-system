import { Badge, badgeStatusVariants, type BadgeStatus } from "@/registry/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const claims: { id: string; member: string; amount: string; status: BadgeStatus; label: string }[] = [
  { id: "OH260600014", member: "Mukamana Claudine", amount: "186,400", status: "pending", label: "Pending" },
  { id: "OH260600011", member: "Niyonzima Jean Bosco", amount: "412,300", status: "in-review", label: "In review" },
  { id: "OH260600009", member: "Uwimana Aline", amount: "94,000", status: "changes-requested", label: "Changes requested" },
  { id: "OH260600006", member: "Habimana Eric", amount: "1,250,000", status: "approved", label: "Approved" },
  { id: "OH260600004", member: "Ingabire Diane", amount: "38,500", status: "rejected", label: "Rejected" },
  { id: "OH260600002", member: "Mugisha Patrick", amount: "702,900", status: "paid", label: "Paid" },
];

export function ClaimsQueue() {
  return (
    <Table density="compact">
      <TableCaption>Occupational hazard claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Case ID</TableHead>
          <TableHead>Member</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {claims.map((c) => (
          <TableRow key={c.id}>
            <TableCell className="tabular-nums">{c.id}</TableCell>
            <TableCell primary>{c.member}</TableCell>
            <TableCell align="end" className="tabular-nums">
              {c.amount}
            </TableCell>
            <TableCell>
              <Badge variant={badgeStatusVariants[c.status]} showDot>
                {c.label}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
