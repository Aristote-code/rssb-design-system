import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableNoValue, TableRow } from "@/registry/ui/table";

const DEPENDANTS = [
  { name: "Iradukunda Kevin", relation: "Child", born: "4 Mar 2015", nid: null },
  { name: "Uwimana Claudine", relation: "Spouse", born: "19 Aug 1986", nid: "1 1986 7 0045678 9 04" },
  { name: "Ishimwe Gloria", relation: "Child", born: "30 Jan 2019", nid: null },
];

export function DependantsNoValue() {
  return (
    <Table>
      <TableCaption visuallyHidden>Dependants</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Relationship</TableHead>
          <TableHead>Date of birth</TableHead>
          <TableHead>National ID</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {DEPENDANTS.map((d) => (
          <TableRow key={d.name}>
            <TableCell primary>{d.name}</TableCell>
            <TableCell>{d.relation}</TableCell>
            <TableCell>{d.born}</TableCell>
            <TableCell>{d.nid ?? <TableNoValue />}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
