import { AvatarGroup } from "@/registry/ui/avatar-group";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const rows = [
  { id: "PA260500021", member: "Mukamana Claudine", officers: [{ name: "Uwase Mutoni" }, { name: "Mugisha Eric" }] },
  { id: "PA260500017", member: "Habimana Eric", officers: [{ name: "Ingabire Diane" }] },
  { id: "PA260500012", member: "Uwimana Aline", officers: [{ name: "Uwase Mutoni" }, { name: "Niyonsaba Grace" }, { name: "Kayitesi Aline" }, { name: "Mugisha Eric" }, { name: "Ndayisaba Patrick" }] },
];

export function QueueTable() {
  return (
    <Table density="compact">
      <TableCaption>Pension applications</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Application</TableHead>
          <TableHead>Member</TableHead>
          <TableHead>Officers</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.id}>
            <TableCell className="tabular-nums">{r.id}</TableCell>
            <TableCell primary>{r.member}</TableCell>
            <TableCell>
              <AvatarGroup size="xs" label={`Officers on ${r.id}`} people={r.officers} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
