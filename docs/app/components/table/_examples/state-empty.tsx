import { NoClaimsIllustration } from "@/registry/illustrations";
import { EmptyState } from "@/registry/ui/empty-state";
import { Table, TableBody, TableCaption, TableEmpty, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

export function BenefitsEmpty() {
  return (
    <Table>
      <TableCaption visuallyHidden>Funeral grants to review</TableCaption>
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
        <TableEmpty>
          <EmptyState media={<NoClaimsIllustration />} size="sm" icon="clipboard-text" titleAs="h3" title="No benefits to review" description="New occupational hazard benefits appear here when a case officer sends them for review." />
        </TableEmpty>
      </TableBody>
    </Table>
  );
}
