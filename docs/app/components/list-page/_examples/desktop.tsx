"use client";

import * as React from "react";
import { Badge, badgeStatusVariants, type BadgeStatus } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { FilterMenu } from "@/registry/ui/filter-bar";
import { Grid } from "@/registry/ui/grid";
import { Link } from "@/registry/ui/link";
import { PageHeader } from "@/registry/ui/page-header";
import { Pagination, PaginationSummary } from "@/registry/ui/pagination";
import { SearchField } from "@/registry/ui/search-field";
import { SelectionBar } from "@/registry/ui/selection-bar";
import { StatCard } from "@/registry/ui/stat-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/registry/ui/table";
import { TableToolbar, TableToolbarActions } from "@/registry/ui/table-toolbar";

const APPLICATIONS: { id: string; applicant: string; rssb: string; benefit: string; received: string; status: BadgeStatus; label: string }[] = [
  { id: "PA-2026-1042", applicant: "Uwase Aline", rssb: "10406138W", benefit: "Old age pension", received: "26 Nov 2026", status: "pending", label: "Pending" },
  { id: "PA-2026-1041", applicant: "Habimana Eric", rssb: "10350151L", benefit: "Invalidity pension", received: "25 Nov 2026", status: "pending", label: "Pending" },
  { id: "PA-2026-1040", applicant: "Mukamana Grace", rssb: "00346576", benefit: "Survivor's pension", received: "25 Nov 2026", status: "changes-requested", label: "Changes requested" },
  { id: "PA-2026-1039", applicant: "Niyonzima Jean", rssb: "10000882", benefit: "Old age pension", received: "24 Nov 2026", status: "in-review", label: "In review" },
  { id: "PA-2026-1038", applicant: "Ingabire Diane", rssb: "10467015E", benefit: "Old age pension", received: "24 Nov 2026", status: "pending", label: "Pending" },
  { id: "PA-2026-1037", applicant: "Murekatete Marie", rssb: "10288430K", benefit: "Survivor's pension", received: "21 Nov 2026", status: "pending", label: "Pending" },
  { id: "PA-2026-1036", applicant: "Nzeyimana Albert", rssb: "10512207C", benefit: "Old age pension", received: "20 Nov 2026", status: "approved", label: "Approved" },
  { id: "PA-2026-1035", applicant: "Karisa Phocas", rssb: "00346577", benefit: "Invalidity pension", received: "19 Nov 2026", status: "changes-requested", label: "Changes requested" },
];

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "in-review", label: "In review" },
  { value: "changes-requested", label: "Changes requested" },
  { value: "approved", label: "Approved" },
];
const BENEFITS = [
  { value: "old-age", label: "Old age pension" },
  { value: "invalidity", label: "Invalidity pension" },
  { value: "survivor", label: "Survivor's pension" },
];

/* L2 List or queue, staff (Imisanzu's pension applications): the page's h1 for screen readers only
   (the menu says where the person is), three figures, then the Table with its title, search, two
   filters and the one filled button on one row, the reference as a cell link that opens the
   application (no actions column), the pages under the rows, and the Selection bar for ticked rows. */
export function PensionApplications() {
  const [status, setStatus] = React.useState<string[]>([]);
  const [benefit, setBenefit] = React.useState<string[]>([]);
  const selection = useTableSelection(APPLICATIONS.map((a) => a.id));
  const [done, setDone] = React.useState("");
  return (
    <>
      <PageHeader title="Pension applications" hideTitle />
      <Grid as="ul" columns={3} aria-label="Applications at a glance">
        <li className="grid"><StatCard icon="document-text" label="Pending" value="54" /></li>
        <li className="grid"><StatCard icon="receipt-edit" label="Changes requested" value="5" /></li>
        <li className="grid"><StatCard icon="clock" label="Due this week" value="12" /></li>
      </Grid>
      <Table
        density="compact"
        toolbar={
          <TableToolbar label="Pension applications" title="Applications" count="128 applications">
            <SearchField size="sm" landmark={false} label="Search applications" placeholder="Application, name or RSSB number" />
            <FilterMenu label="Status" options={STATUSES} value={status} onValueChange={setStatus} />
            <FilterMenu label="Benefit" options={BENEFITS} value={benefit} onValueChange={setBenefit} />
            <TableToolbarActions>
              <Button size="sm" leadingIcon="add">
                New application
              </Button>
            </TableToolbarActions>
          </TableToolbar>
        }
        footer={
          <>
            <PaginationSummary page={1} pageSize={8} total={128} />
            <Pagination page={1} pageCount={16} getHref={(p) => `?page=${p}`} label="Applications pages" className="w-full" />
          </>
        }
      >
        <TableCaption visuallyHidden>Pension applications, newest first</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>
              <TableSelectAll selection={selection} label="applications" />
            </TableHead>
            <TableHead>Application</TableHead>
            <TableHead>Applicant</TableHead>
            <TableHead>RSSB number</TableHead>
            <TableHead>Benefit</TableHead>
            <TableHead align="end">Received</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {APPLICATIONS.map((a) => (
            <TableRow key={a.id} selected={selection.isSelected(a.id)}>
              <TableCell>
                <TableSelectRow selection={selection} value={a.id} label={`application ${a.id}`} />
              </TableCell>
              <TableCell primary>
                <Link variant="cell" href={`#${a.id}`}>
                  {a.id}
                </Link>
              </TableCell>
              <TableCell>{a.applicant}</TableCell>
              <TableCell>{a.rssb}</TableCell>
              <TableCell>{a.benefit}</TableCell>
              <TableCell align="end">{a.received}</TableCell>
              <TableCell>
                <Badge variant={badgeStatusVariants[a.status]}>
                  {a.label}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p role="status" className="text-caption-regular text-secondary">{done}</p>
      <SelectionBar
        label="Selected applications"
        count={selection.count}
        onClear={selection.clear}
        actions={[
          {
            id: "assign",
            label: "Assign to me",
            icon: "user-add",
            onSelect: () => {
              setDone(`${selection.count} applications assigned to you`);
              selection.clear();
            },
          },
          { id: "export", label: "Export", icon: "export", onSelect: () => setDone(`${selection.count} applications exported`) },
        ]}
      />
    </>
  );
}
