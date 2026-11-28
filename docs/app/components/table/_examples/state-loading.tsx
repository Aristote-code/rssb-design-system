import { Table, TableBody, TableCaption, TableHead, TableHeader, TableLoading, TableRow } from "@/registry/ui/table";

export function BenefitsLoading() {
  return (
    <Table>
      <TableCaption visuallyHidden>Survivor benefits to review</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Case</TableHead>
          <TableHead>Member</TableHead>
          <TableHead>Benefit</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableLoading label="Loading benefits to review" rows={5} />
      </TableBody>
    </Table>
  );
}
