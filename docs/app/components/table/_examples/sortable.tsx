"use client";

import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, useTableSort } from "@/registry/ui/table";

const PAYMENTS = [
  { month: "June 2026", paidOn: new Date(2026, 5, 25), amount: 214_600 },
  { month: "July 2026", paidOn: new Date(2026, 6, 25), amount: 214_600 },
  { month: "August 2026", paidOn: new Date(2026, 7, 26), amount: 221_040 },
  { month: "September 2026", paidOn: new Date(2026, 8, 25), amount: 221_040 },
  { month: "October 2026", paidOn: new Date(2026, 9, 24), amount: 198_300 },
];

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function PensionPaymentsSortable() {
  // Newest first; a date or amount column sorts largest first on its first press.
  const { rows, sortProps } = useTableSort(PAYMENTS, {
    columns: { paidOn: (p) => p.paidOn, amount: (p) => p.amount },
    initial: { column: "paidOn", direction: "descending" },
    firstDirection: { paidOn: "descending", amount: "descending" },
  });

  return (
    <Table>
      <TableCaption>Pension payments</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead {...sortProps("paidOn")}>Paid on</TableHead>
          <TableHead align="end" {...sortProps("amount")}>
            Amount (RWF)
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((p) => (
          <TableRow key={p.month}>
            <TableCell>{p.month}</TableCell>
            <TableCell>{date.format(p.paidOn)}</TableCell>
            <TableCell align="end">{p.amount.toLocaleString("en-US")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
