import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const MEMBERS = [
  { name: "Uwase Aline", nid: "1 1997 8 0012345 6 71", employer: "Umucyo Builders Ltd", status: "Active" },
  { name: "Habimana Eric", nid: "1 1988 7 0023456 7 82", employer: "Kigali Fresh Foods", status: "Active" },
  { name: "Mukamana Grace", nid: "1 2000 8 0034567 8 93", employer: "Umucyo Builders Ltd", status: "Suspended" },
];

export function MembersWithAvatars() {
  return (
    <Table>
      <TableCaption visuallyHidden>Members</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Member</TableHead>
          <TableHead>Employer</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {MEMBERS.map((m) => (
          <TableRow key={m.nid}>
            <TableCell primary>
              <span className="flex items-center gap-12">
                <Avatar size="sm" name={m.name} decorative />
                <span className="grid">
                  <span className="text-caption-medium">{m.name}</span>
                  <span className="text-muted">{m.nid}</span>
                </span>
              </span>
            </TableCell>
            <TableCell>
              <span className="flex items-center gap-8">
                <Avatar size="xs" kind="organisation" name={m.employer} decorative />
                {m.employer}
              </span>
            </TableCell>
            <TableCell>
              <Badge variant={m.status === "Active" ? "success" : "warning"}>{m.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
