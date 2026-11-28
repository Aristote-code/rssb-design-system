import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/* Two years of monthly contributions: the header stays in view while the rows scroll. */
const ROWS = [2025, 2026].flatMap((year) =>
  MONTHS.map((month, i) => ({ period: `${month} ${year}`, salary: 480_000 + (year - 2025) * 24_000, contribution: Math.round((480_000 + (year - 2025) * 24_000) * 0.06), key: `${year}-${i}` })),
).reverse();

export function ContributionsStickyHeader() {
  return (
    <Table stickyHeader>
      <TableCaption visuallyHidden>Monthly contributions, 2025 and 2026</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Period</TableHead>
          <TableHead align="end">Gross salary (RWF)</TableHead>
          <TableHead align="end">Pension contribution (RWF)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((r) => (
          <TableRow key={r.key}>
            <TableCell>{r.period}</TableCell>
            <TableCell align="end">{r.salary.toLocaleString("en-US")}</TableCell>
            <TableCell align="end">{r.contribution.toLocaleString("en-US")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
