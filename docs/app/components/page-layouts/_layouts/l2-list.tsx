"use client";

import { Badge, badgeStatusVariants, type BadgeStatus } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Grid } from "@/registry/ui/grid";
import { PageHeader } from "@/registry/ui/page-header";
import { Pagination } from "@/registry/ui/pagination";
import { StatCard } from "@/registry/ui/stat-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";
import { LayoutShell } from "./shell";

const ROWS: [string, string, string, BadgeStatus, string][] = [
  ["PA-2026-1042", "Uwase Aline", "Old age pension", "in-review", "In review"],
  ["PA-2026-1041", "Habimana Eric", "Invalidity pension", "pending", "Pending"],
  ["PA-2026-1040", "Mukamana Grace", "Survivor's pension", "changes-requested", "Changes requested"],
  ["PA-2026-1039", "Niyonzima Jean", "Old age pension", "approved", "Approved"],
];

/* L2 List or queue: PageHeader, a row of figures, then the Table with its toolbar and pages. */
export function ListLayout() {
  return (
    <LayoutShell id="l2" current="queue">
      <PageHeader titleAs="h2" title="My queue" description="Pension applications assigned to you." actions={<Button leadingIcon="add">New application</Button>} />
      <Grid as="ul" columns={3} aria-label="Queue figures">
        <li className="grid"><StatCard variant="tile" icon="task-square" label="To review" value="128" /></li>
        <li className="grid"><StatCard variant="tile" icon="clock" label="Due this week" value="12" /></li>
        <li className="grid"><StatCard variant="tile" icon="tick-circle" label="Closed this month" value="312" /></li>
      </Grid>
      <Table
        toolbar={<TableToolbar label="Applications" title="Applications" count="128 applications" />}
        footer={<Pagination page={1} pageCount={13} getHref={(p) => `#l2-page-${p}`} label="Applications pages" />}
      >
        <TableCaption visuallyHidden>Pension applications</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Application no.</TableHead>
            <TableHead>Applicant</TableHead>
            <TableHead>Benefit</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map(([id, name, benefit, status, label]) => (
            <TableRow key={id}>
              <TableCell primary>{id}</TableCell>
              <TableCell>{name}</TableCell>
              <TableCell>{benefit}</TableCell>
              <TableCell>
                <Badge variant={badgeStatusVariants[status]} showDot>
                  {label}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </LayoutShell>
  );
}
