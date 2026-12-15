"use client";

import { SelectionBar } from "@/registry/ui/selection-bar";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/registry/ui/table";

const PAYMENTS = [
  { id: "2026-11", period: "November 2026", amount: "45,000" },
  { id: "2026-10", period: "October 2026", amount: "45,000" },
  { id: "2026-09", period: "September 2026", amount: "42,500" },
];

/** Rows carry no Buttons: tick payments and the Selection bar holds the sm actions for them. */
export default function SelectionActions() {
  return <PaymentsSelection position="fixed" />;
}

/** The same with two payments ticked and the bar in the flow (a picture, for the Figma page). */
export function PaymentsSelectionPicture() {
  return <PaymentsSelection position="static" />;
}

function PaymentsSelection({ position }: { position: "fixed" | "static" }) {
  const selection = useTableSelection(
    PAYMENTS.map((p) => p.id),
    position === "static" ? { defaultSelected: ["2026-11", "2026-10"] } : {},
  );
  return (
    <div className="grid w-full gap-16">
      <Table>
        <TableCaption visuallyHidden>Contribution payments</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>
              <TableSelectAll selection={selection} label="payments" />
            </TableHead>
            <TableHead>Period</TableHead>
            <TableHead align="end">Amount (RWF)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PAYMENTS.map((p) => (
            <TableRow key={p.id} selected={selection.isSelected(p.id)}>
              <TableCell>
                <TableSelectRow selection={selection} value={p.id} label={`payment for ${p.period}`} />
              </TableCell>
              <TableCell primary>{p.period}</TableCell>
              <TableCell align="end">{p.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <SelectionBar
        position={position}
        label="Selected payments"
        count={selection.count}
        onClear={selection.clear}
        actions={[
          { id: "download", label: "Download receipts", icon: "document-download" },
          { id: "email", label: "Email receipts", icon: "sms" },
        ]}
      />
    </div>
  );
}

/** A picture of the bar with two dependants ticked (for the Figma page). */
export function DependantsSelectionPicture() {
  return (
    <SelectionBar
      position="static"
      label="Selected dependants"
      count={2}
      onClear={() => {}}
      actions={[
        { id: "certificates", label: "Download certificates", icon: "document-download" },
        { id: "remove", label: "Remove", icon: "user-remove", destructive: true },
      ]}
    />
  );
}
