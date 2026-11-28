import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PrintButton, PrintDocument } from "@/registry/ui/print-document";
import { SummaryTotal } from "@/registry/ui/summary-total";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/* A member's yearly contribution statement: a table that can run to a second page. Its header row repeats on every printed page. */
export function ContributionStatement() {
  return (
    <div className="mx-auto flex w-full max-w-[210mm] flex-col gap-16">
      <PrintButton documentId="statement-10467015E-2025" className="self-end">
        Print statement
      </PrintButton>
      <PrintDocument
        id="statement-10467015E-2025"
        title="Contribution statement"
        reference="Year 2025"
        issued="Issued 12 November 2026"
        logo={<img src="/rssb-logo.svg" alt="RSSB" />}
        organisation={["Rwanda Social Security Board", "KN 3 Rd, Kigali"]}
        meta={
          <DescriptionList columns={2} aria-label="Member">
            <DescriptionItem label="Member">Kamikazi Eliane</DescriptionItem>
            <DescriptionItem label="RSSB number">10467015E</DescriptionItem>
            <DescriptionItem label="National ID">1195880023450022</DescriptionItem>
            <DescriptionItem label="Scheme">Pension</DescriptionItem>
          </DescriptionList>
        }
        footer={<p className="m-0">Contributions received after 12 November 2026 are not shown. Questions: call 4044.</p>}
      >
        <Table density="compact">
          <TableCaption>Pension contributions in 2025</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead>Employer</TableHead>
              <TableHead align="end">Gross salary (RWF)</TableHead>
              <TableHead align="end">Contribution (RWF)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {months.map((m) => (
              <TableRow key={m}>
                <TableCell>{m}</TableCell>
                <TableCell>Umucyo Builders Ltd</TableCell>
                <TableCell align="end">450,000</TableCell>
                <TableCell align="end">27,000</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <SummaryTotal title="Year total" titleAs="h2" items={[{ label: "Months contributed", value: "12" }]} label="Total contributions" value="RWF 324,000" />
      </PrintDocument>
    </div>
  );
}
