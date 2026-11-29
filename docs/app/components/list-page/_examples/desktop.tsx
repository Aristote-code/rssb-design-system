"use client";

import * as React from "react";
import { Badge, badgeStatusVariants, type BadgeStatus } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { FilterMenu } from "@/registry/ui/filter-bar";
import { Grid } from "@/registry/ui/grid";
import { PageHeader } from "@/registry/ui/page-header";
import { Pagination, PaginationSummary } from "@/registry/ui/pagination";
import { SearchField } from "@/registry/ui/search-field";
import { StatCard } from "@/registry/ui/stat-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, TableSelectAll, TableSelectRow, useTableSelection } from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";

const APPLICATIONS: { id: string; applicant: string; benefit: string; received: string; status: BadgeStatus; label: string }[] = [
  { id: "PA-2026-1042", applicant: "Uwase Aline", benefit: "Old age pension", received: "26 Nov 2026", status: "in-review", label: "In review" },
  { id: "PA-2026-1041", applicant: "Habimana Eric", benefit: "Invalidity pension", received: "25 Nov 2026", status: "pending", label: "Pending" },
  { id: "PA-2026-1040", applicant: "Mukamana Grace", benefit: "Survivor's pension", received: "25 Nov 2026", status: "changes-requested", label: "Changes requested" },
  { id: "PA-2026-1039", applicant: "Niyonzima Jean", benefit: "Old age pension", received: "24 Nov 2026", status: "approved", label: "Approved" },
  { id: "PA-2026-1038", applicant: "Ingabire Diane", benefit: "Old age pension", received: "24 Nov 2026", status: "in-review", label: "In review" },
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

/* L2 List or queue, staff: the page's title and one primary action, three figures, then the Table
   with its toolbar (search, two filters, the bulk bar while rows are ticked) and its pages. */
export function PensionApplications() {
  const [status, setStatus] = React.useState<string[]>([]);
  const [benefit, setBenefit] = React.useState<string[]>([]);
  const selection = useTableSelection(APPLICATIONS.map((a) => a.id));
  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Pension applications" description="Applications assigned to your team, newest first." actions={<Button leadingIcon="add">New application</Button>} />
      <Grid as="ul" columns={3} aria-label="Applications at a glance">
        <li className="grid"><StatCard variant="tile" icon="task-square" label="To review" value="128" /></li>
        <li className="grid"><StatCard variant="tile" icon="clock" label="Due this week" value="12" /></li>
        <li className="grid"><StatCard variant="tile" icon="tick-circle" label="Closed this month" value="312" /></li>
      </Grid>
      <Table
        density="compact"
        toolbar={
          <TableToolbar
            label="Pension applications"
            title="Applications"
            titleAs="h3"
            count="128 applications"
            selectedCount={selection.count}
            onClearSelection={selection.clear}
            bulkActions={
              <Button size="sm" variant="outline" leadingIcon="user-tick">
                Assign
              </Button>
            }
          >
            <SearchField size="sm" landmark={false} label="Search applications" placeholder="Application number, name or ID number" className="sm:min-w-dialog-sm-width" />
            <FilterMenu label="Status" options={STATUSES} value={status} onValueChange={setStatus} />
            <FilterMenu label="Benefit" options={BENEFITS} value={benefit} onValueChange={setBenefit} />
          </TableToolbar>
        }
        footer={
          <>
            <PaginationSummary page={1} pageSize={5} total={128} />
            <Pagination page={1} pageCount={26} getHref={(p) => `?page=${p}`} label="Applications pages" className="w-full" />
          </>
        }
      >
        <TableCaption visuallyHidden>Pension applications assigned to your team</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>
              <TableSelectAll selection={selection} label="applications" />
            </TableHead>
            <TableHead>Application</TableHead>
            <TableHead>Applicant</TableHead>
            <TableHead>Benefit</TableHead>
            <TableHead>Received</TableHead>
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
                <a href={`#${a.id}`} className="rounded-sm text-caption-medium text-link underline hover:text-link-hover focus-visible:focus-ring">
                  {a.id}
                </a>
              </TableCell>
              <TableCell>{a.applicant}</TableCell>
              <TableCell>{a.benefit}</TableCell>
              <TableCell>{a.received}</TableCell>
              <TableCell>
                <Badge variant={badgeStatusVariants[a.status]} showDot>
                  {a.label}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
