import { Badge } from "@/registry/ui/badge";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableRowActions } from "@/registry/ui/table";

const CLAIMS = [
  { id: "CLM-2026-0142", facility: "CHUK", submitted: "20 Nov 2026", amount: 184_500, status: "In review" },
  { id: "CLM-2026-0128", facility: "Muhima District Hospital", submitted: "2 Nov 2026", amount: 37_800, status: "Paid" },
  { id: "CLM-2026-0117", facility: "King Faisal Hospital", submitted: "18 Oct 2026", amount: 92_000, status: "Needs documents" },
];

export function MemberClaimsStack() {
  return (
    <Table responsive="stack">
      <TableCaption visuallyHidden>Your claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead>Health facility</TableHead>
          <TableHead hideInStack>Submitted on</TableHead>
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
              <a href={`#${c.id}`} className="rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring">
                {c.id}
              </a>
            </TableCell>
            <TableCell>{c.facility}</TableCell>
            <TableCell>{c.submitted}</TableCell>
            <TableCell align="end">{c.amount.toLocaleString("en-US")}</TableCell>
            <TableCell>
              <Badge variant={c.status === "Paid" ? "success" : c.status === "Needs documents" ? "warning" : "primary"}>{c.status}</Badge>
            </TableCell>
            <TableCell>
              <TableRowActions label={`claim ${c.id}`}>
                <DropdownMenuItem leadingIcon="eye">View claim</DropdownMenuItem>
                <DropdownMenuItem leadingIcon="document-download">Download receipt</DropdownMenuItem>
              </TableRowActions>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
