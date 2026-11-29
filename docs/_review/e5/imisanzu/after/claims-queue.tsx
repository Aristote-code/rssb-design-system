// The IMISANZU applications queue (../claims-queue.tsx) rebuilt the RSSB way: what the check-and-fix
// mode ends with after rssb fix and the hand fixes it reports. Intent "build the pension applications
// queue": L2 List or queue, the List page pattern. Proof fixture for rssb; it should check clean.
// rssb-pattern: list-page
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterBar, FilterMenu } from "@/components/ui/filter-bar";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination, PaginationSummary } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { StatCard } from "@/components/ui/stat-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableToolbar } from "@/components/ui/table-toolbar";
import { TopBar } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

type Status = { label: string; variant: "neutral" | "primary" | "success" | "warning" };
const STATUS: Record<string, Status> = {
  review: { label: "To be reviewed", variant: "warning" },
  inReview: { label: "In review", variant: "primary" },
  approved: { label: "Approved", variant: "success" },
  inactive: { label: "Inactive", variant: "neutral" },
};

const rows = [
  { id: "INV-2026-0412", name: "Mukamana Josiane", nid: "1 1985 8 0012345 0 12", date: "12 Nov 2026", status: "review" },
  { id: "INV-2026-0409", name: "Habimana Jean Bosco", nid: "1 1979 8 0098765 1 04", date: "11 Nov 2026", status: "review" },
  { id: "INV-2026-0401", name: "Uwimana Claudine", nid: "1 1990 7 0045678 0 33", date: "9 Nov 2026", status: "inReview" },
  { id: "INV-2026-0397", name: "Niyonzima Eric", nid: "1 1982 8 0023456 0 21", date: "8 Nov 2026", status: "approved" },
  { id: "INV-2026-0390", name: "Ingabire Sandrine", nid: "1 1988 7 0034567 1 09", date: "6 Nov 2026", status: "review" },
  { id: "INV-2026-0384", name: "Mugisha Patrick", nid: "1 1975 8 0067890 0 15", date: "5 Nov 2026", status: "inactive" },
  { id: "INV-2026-0379", name: "Uwase Aline", nid: "1 1993 7 0056789 0 41", date: "4 Nov 2026", status: "approved" },
];

const STATUSES = Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label }));

export default function ClaimsQueue() {
  return (
    <AppShell
      variant="staff"
      navigation={
        <>
          <SideNavigationHeader title="Invalidity pension" subtitle="RSSB" />
          <SideNavigationSection>
            <SideNavigationItem href="/" icon="home">
              Home
            </SideNavigationItem>
            <SideNavigationItem href="/applications" icon="document-text" current count={128}>
              Applications
            </SideNavigationItem>
          </SideNavigationSection>
        </>
      }
      topBar={
        <TopBar>
          <UserChip name="Uwase Diane" role="Benefits officer" />
        </TopBar>
      }
    >
      <div className="flex flex-col gap-24">
        <PageHeader title="Applications" description="Invalidity pension applications assigned to your team, newest first." actions={<Button leadingIcon="add">New application</Button>} />
        <ul aria-label="Applications by status" className="m-0 grid list-none grid-cols-1 gap-12 p-0 sm:grid-cols-3">
          <li className="grid">
            <StatCard variant="tile" label="To be reviewed" value="128" />
          </li>
          <li className="grid">
            <StatCard variant="tile" label="Approved this month" value="312" />
          </li>
          <li className="grid">
            <StatCard variant="tile" label="Rejected this month" value="41" />
          </li>
        </ul>
        <Table
          density="compact"
          toolbar={
            <TableToolbar label="Applications" title="Applications" count="1,046 applications">
              <SearchField size="sm" landmark={false} label="Search applications" placeholder="Application number, name or ID" />
              <FilterBar label="Filter applications">
                <FilterMenu label="Status" options={STATUSES} value={[]} onValueChange={() => {}} />
              </FilterBar>
            </TableToolbar>
          }
          footer={
            <>
              <PaginationSummary page={1} pageSize={7} total={1046} />
              <Pagination page={1} pageCount={150} getHref={(p) => `?page=${p}`} label="Applications pages" />
            </>
          }
        >
          <TableCaption visuallyHidden>Invalidity pension applications</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Application</TableHead>
              <TableHead>Applicant</TableHead>
              <TableHead>National ID</TableHead>
              <TableHead>Applied</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell primary>
                  <a href={`/applications/${r.id}`}>{r.id}</a>
                </TableCell>
                <TableCell>{r.name}</TableCell>
                <TableCell>{r.nid}</TableCell>
                <TableCell>{r.date}</TableCell>
                <TableCell>
                  <Badge variant={STATUS[r.status].variant} showDot>
                    {STATUS[r.status].label}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AppShell>
  );
}
