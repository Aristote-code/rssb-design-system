import { Badge } from "@/registry/ui/badge";
import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const CLAIMS = [
  { id: "CLM-2026-0142", member: "Uwase Diane", number: "1199 0800 1234 5678", employer: "Umucyo Builders Ltd", amount: "86,500", status: "In review" },
  { id: "CLM-2026-0139", member: "Habimana Jean", number: "1187 0800 5521 0093", employer: "Kigali Fresh Foods", amount: "42,000", status: "Approved" },
  { id: "CLM-2026-0131", member: "Mukamana Claudine", number: "1192 0700 3310 4412", employer: "Inzozi Schools", amount: "128,750", status: "In review" },
];

export function ClaimsWithMemberPreview() {
  return (
    <Table>
      <TableCaption visuallyHidden>Claims waiting for review</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead>Member</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {CLAIMS.map((c) => (
          <TableRow key={c.id}>
            <TableCell>{c.id}</TableCell>
            <TableCell>
              <HoverCard>
                <HoverCardTrigger>
                  <Link href={`#member-${c.number.replace(/ /g, "")}`}>{c.member}</Link>
                </HoverCardTrigger>
                <HoverCardContent arrow>
                  <HoverCardHeader avatar={{ name: c.member }} title={c.member} description={`RSSB ${c.number}`} badge={<Badge variant="success">Active</Badge>} />
                  <HoverCardDetails>
                    <HoverCardDetail label="Employer">{c.employer}</HoverCardDetail>
                    <HoverCardDetail label="Scheme">Medical, pension</HoverCardDetail>
                    <HoverCardDetail label="Open claims">2</HoverCardDetail>
                  </HoverCardDetails>
                </HoverCardContent>
              </HoverCard>
            </TableCell>
            <TableCell align="end">{c.amount}</TableCell>
            <TableCell>
              <Badge variant={c.status === "Approved" ? "success" : "primary"}>{c.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
