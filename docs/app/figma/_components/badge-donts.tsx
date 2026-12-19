/**
 * The live Don'ts of Badge's Figma page, drawn with the real component so designers see the
 * mistake itself. Each is the bad example of the same title in specs/badge.md. The restyled
 * badge, the colour-name variant and the free icon cannot be drawn with RSSB props, so those
 * three show their code only.
 */
import type * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";

/** The months of the solid-column example and its fix, newest first. */
export const COLUMN_MONTHS: { month: string; status: "Paid" | "Overdue" }[] = [
  { month: "September 2026", status: "Overdue" },
  { month: "August 2026", status: "Paid" },
  { month: "July 2026", status: "Paid" },
];

/* The Badge warns and leaves the dot out: what people get is the icon alone, not both. */
function DotAndIcon() {
  return (
    <Badge tone="success" showIcon showDot>
      Approved
    </Badge>
  );
}

/* An action in a badge: it looks like a status and cannot be focused or pressed. */
function PayNow() {
  return <Badge tone="primary">Pay now</Badge>;
}

function DateInABadge() {
  return <Badge tone="warning">15 December 2026</Badge>;
}

/* Solid badges down a column: every row shouts, so the one Overdue no longer stands out. */
function SolidColumn() {
  return (
    <Table density="compact" className="w-full">
      <TableCaption visuallyHidden>Pension contributions</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {COLUMN_MONTHS.map((m) => (
          <TableRow key={m.month}>
            <TableCell primary>{m.month}</TableCell>
            <TableCell>
              <Badge tone={m.status === "Paid" ? "primary" : "error"} variant="solid" showDot>
                {m.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** Keyed by the ### title of the bad example in specs/badge.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "A dot and an icon together (review only)": <DotAndIcon />,
    "A badge used as a button (review only)": <PayNow />,
    "A date in a badge (review only)": <DateInABadge />,
    "Solid badges down a table column (review only)": <SolidColumn />,
  };
}
