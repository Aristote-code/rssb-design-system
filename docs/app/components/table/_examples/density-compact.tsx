import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const CLAIMS = [
  { id: "CLM-2026-0142", facility: "CHUK", amount: 184_500, status: "In review" },
  { id: "CLM-2026-0141", facility: "King Faisal Hospital", amount: 92_000, status: "In review" },
  { id: "CLM-2026-0139", facility: "Muhima District Hospital", amount: 37_800, status: "Paid" },
  { id: "CLM-2026-0137", facility: "Kibagabaga Hospital", amount: 251_300, status: "Paid" },
  { id: "CLM-2026-0136", facility: "CHUB", amount: 64_250, status: "Refused" },
];

export function ClaimsQueueCompact() {
  return (
    <Table density="compact">
      <TableCaption visuallyHidden>Claims to review</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead>Health facility</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {CLAIMS.map((c) => (
          <TableRow key={c.id}>
            <TableCell primary>
              <a href={`#${c.id}`} className="rounded-sm text-caption-medium text-link underline hover:text-link-hover focus-visible:focus-ring">
                {c.id}
              </a>
            </TableCell>
            <TableCell>{c.facility}</TableCell>
            <TableCell align="end">{c.amount.toLocaleString("en-US")}</TableCell>
            <TableCell>
              <Badge variant={c.status === "Paid" ? "success" : c.status === "Refused" ? "error" : "primary"}>{c.status}</Badge>
            </TableCell>
            <TableCell>
              <Button variant="ghost" size="sm">
                Review
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
