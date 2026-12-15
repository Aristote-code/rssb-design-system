"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Link } from "@/registry/ui/link";
import { SelectionBar, type SelectionBarAction } from "@/registry/ui/selection-bar";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/registry/ui/table";

type Message = { ref: string; member: string; sent: string; failed: boolean };
const MESSAGES: Message[] = [
  { ref: "MSG-2026-18204", member: "Uwase Aline", sent: "14 Dec 2026", failed: true },
  { ref: "MSG-2026-18203", member: "Habimana Eric", sent: "14 Dec 2026", failed: false },
  { ref: "MSG-2026-18199", member: "Mukamana Grace", sent: "13 Dec 2026", failed: true },
  { ref: "MSG-2026-18190", member: "Niyonzima Jean", sent: "13 Dec 2026", failed: false },
];

/* Tick messages and the bar rises at the bottom of the window. Resend shows only while the ticked
   rows include a failed message; Send a message goes to the send page. Each row opens by its link. */
export function MessagesSelection() {
  const selection = useTableSelection(MESSAGES.map((m) => m.ref));
  const [done, setDone] = React.useState("");
  const failed = MESSAGES.filter((m) => m.failed && selection.isSelected(m.ref));
  const actions: SelectionBarAction[] = [
    ...(failed.length
      ? [
          {
            id: "resend",
            label: "Resend",
            icon: "refresh",
            onSelect: () => {
              setDone(failed.length === 1 ? "1 message resent" : `${failed.length} messages resent`);
              selection.clear();
            },
          } satisfies SelectionBarAction,
        ]
      : []),
    { id: "message", label: "Send a message", icon: "sms", link: <a href={`#send-${selection.selected.join(",")}`} /> },
  ];
  return (
    <div className="grid gap-8">
      <Table>
        <TableCaption visuallyHidden>Messages, newest first</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>
              <TableSelectAll selection={selection} label="messages" />
            </TableHead>
            <TableHead>Message</TableHead>
            <TableHead>Member</TableHead>
            <TableHead>Sent on</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {MESSAGES.map((m) => (
            <TableRow key={m.ref} selected={selection.isSelected(m.ref)}>
              <TableCell>
                <TableSelectRow selection={selection} value={m.ref} label={`message ${m.ref}`} />
              </TableCell>
              <TableCell primary>
                <Link variant="cell" href={`#${m.ref}`}>
                  {m.ref}
                </Link>
              </TableCell>
              <TableCell>{m.member}</TableCell>
              <TableCell>{m.sent}</TableCell>
              <TableCell>{m.failed ? <Badge variant="error">Failed</Badge> : <Badge variant="success">Delivered</Badge>}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p role="status" className="text-caption-regular text-secondary">
        {done}
      </p>
      <SelectionBar label="Selected messages" count={selection.count} onClear={selection.clear} actions={actions} />
    </div>
  );
}
