"use client";

import * as React from "react";
import { BottomNavigation, BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { Link } from "@/registry/ui/link";
import { SelectionBar, type SelectionBarAction, type SelectionBarGroup } from "@/registry/ui/selection-bar";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/registry/ui/table";

const noop = () => {};
const THREE: SelectionBarAction[] = [
  { id: "delete", label: "Delete", icon: "trash", destructive: true },
  { id: "resend", label: "Resend", icon: "refresh" },
  { id: "message", label: "Send a message", icon: "sms", link: <a href="#send" /> },
];
const GROUPS: SelectionBarGroup[] = [
  { label: "Set or change", items: [{ id: "scheme", label: "Scheme", icon: "status-info" }] },
  { label: "Apply an action", items: [{ id: "print", label: "Print", icon: "printer" }] },
];
const SIX: SelectionBarAction[] = [
  { id: "assign", label: "Assign", icon: "user-add" },
  { id: "approve", label: "Approve", icon: "tick-circle" },
  { id: "changes", label: "Ask for changes", icon: "message-text" },
  { id: "download", label: "Download", icon: "document-download" },
  { id: "print", label: "Print", icon: "printer" },
  { id: "delete", label: "Delete", icon: "trash", destructive: true },
];
const ROWS = ["MSG-2026-18204", "MSG-2026-18203", "MSG-2026-18199"];

/** Test fixture: the bar's pictures (static) and one real, floating bar over a selectable table (?nav=1 adds a fixed BottomNavigation). */
export function SelectionBarCases() {
  const selection = useTableSelection(ROWS);
  const [log, setLog] = React.useState("");
  const [nav, setNav] = React.useState(false);
  React.useEffect(() => setNav(new URLSearchParams(window.location.search).has("nav")), []);
  return (
    <main id="main" className="flex flex-col gap-24 px-24 py-24 pb-64">
      <h1 className="text-feature-bold text-primary">Selection bar fixtures</h1>
      <div data-case="one">
        <SelectionBar position="static" label="One selected" count={1} onClear={noop} actions={[{ id: "resend", label: "Resend", icon: "refresh" }]} />
      </div>
      <div data-case="several">
        <SelectionBar position="static" label="Several selected" count={3} onClear={noop} actions={THREE} more={GROUPS} />
      </div>
      <div data-case="overflow">
        <SelectionBar position="static" label="Six actions" count={12} onClear={noop} actions={SIX} />
      </div>
      <div data-case="narrow" style={{ width: 320 }}>
        <SelectionBar position="static" label="Narrow" count={2} onClear={noop} actions={THREE} />
      </div>
      <div data-case="hidden">
        <SelectionBar position="static" label="None selected" count={0} onClear={noop} actions={THREE} />
      </div>
      <div data-case="table" className="grid gap-8">
        <Table>
          <TableCaption visuallyHidden>Messages</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>
                <TableSelectAll selection={selection} label="messages" />
              </TableHead>
              <TableHead>Message</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((r) => (
              <TableRow key={r} selected={selection.isSelected(r)}>
                <TableCell>
                  <TableSelectRow selection={selection} value={r} label={`message ${r}`} />
                </TableCell>
                <TableCell primary>
                  <Link variant="cell" href={`#${r}`}>
                    {r}
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p data-log className="text-caption-regular text-secondary">
          {log}
        </p>
      </div>
      <SelectionBar
        label="Selected messages"
        count={selection.count}
        onClear={selection.clear}
        actions={[
          { id: "resend", label: "Resend", icon: "refresh", onSelect: () => setLog(`resend ${selection.selected.join(",")}`) },
          { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: () => setLog("delete") },
        ]}
        more={GROUPS}
      />
      {nav ? (
        <BottomNavigation>
          <BottomNavigationItem href="#home" icon="home-3" current>
            Home
          </BottomNavigationItem>
          <BottomNavigationItem href="#messages" icon="sms">
            Messages
          </BottomNavigationItem>
        </BottomNavigation>
      ) : null}
    </main>
  );
}
