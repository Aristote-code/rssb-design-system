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
import { StatCard } from "@/registry/ui/stat-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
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

/* The statuses that wait for the officer: their row's action is the outline "Review"; every other
   row has the quiet ghost "View", in the same place. Both fill the action column (md:w-full), which shrinks to the wider
   button (w-0), so the column has one width at every window width and the two labels share one centre line. */
const NEEDS_OFFICER: BadgeStatus[] = ["pending", "changes-requested"];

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
   filters and the one filled button on one row, the reference as a cell link, an outline Review on
   the rows that wait for the officer and a ghost View on the rest, and the pages under the rows. */
export function PensionApplications() {
  const [status, setStatus] = React.useState<string[]>([]);
  const [benefit, setBenefit] = React.useState<string[]>([]);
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
            <TableHead>Application</TableHead>
            <TableHead>Applicant</TableHead>
            <TableHead>RSSB number</TableHead>
            <TableHead>Benefit</TableHead>
            <TableHead align="end">Received</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-0">
              <span className="sr-only">Action</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {APPLICATIONS.map((a) => (
            <TableRow key={a.id}>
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
                <Badge variant={badgeStatusVariants[a.status]} showDot>
                  {a.label}
                </Badge>
              </TableCell>
              <TableCell align="end" className="w-0">
                {NEEDS_OFFICER.includes(a.status) ? (
                  <Button asChild variant="outline" size="sm" className="md:w-full">
                    <a href={`#${a.id}`} aria-label={`Review ${a.id}`}>
                      Review
                    </a>
                  </Button>
                ) : (
                  <Button asChild variant="ghost" size="sm" className="md:w-full">
                    <a href={`#${a.id}`} aria-label={`View ${a.id}`}>
                      View
                    </a>
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
