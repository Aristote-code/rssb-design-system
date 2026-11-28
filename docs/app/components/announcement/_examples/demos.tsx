"use client";

/*
 * Demo clips for the Announcement examples: three RSSB member-portal screens built from RSSB
 * components, each played by DemoScreen (zoom into the change, tap it, show the result). In a
 * product these are usually recorded videos; live scenes like these need no recording and stay
 * sharp at any size.
 */
import * as React from "react";
import { Alert } from "@/registry/ui/alert";
import { Avatar } from "@/registry/ui/avatar";
import { Badge, type BadgeVariant } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Icon } from "@/registry/ui/icon";
import { PageHeader } from "@/registry/ui/page-header";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { DemoScreen } from "./demo-screen";

/* ---- The member portal shell ---- */

function Shell({ current, children }: { current: "claims" | "statements" | "dependants"; children: React.ReactNode }) {
  return (
    <div className="flex size-full gap-24 bg-page p-24">
      <SideNavigation mode="panel" aria-label="Member portal">
        <SideNavigationHeader
          logo={
            <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
              <Icon name="security-safe" variant="bulk" size={24} />
            </span>
          }
          title="Member portal"
          subtitle="Uwase Mutoni"
        />
        <SideNavigationSection>
          <SideNavigationItem href="#home" icon="home-3">
            Home
          </SideNavigationItem>
          <SideNavigationItem href="#claims" icon="receipt-text" current={current === "claims"}>
            Claims
          </SideNavigationItem>
          <SideNavigationItem href="#statements" icon="document-text" current={current === "statements"}>
            Statements
          </SideNavigationItem>
          <SideNavigationItem href="#dependants" icon="profile-2user" current={current === "dependants"}>
            Dependants
          </SideNavigationItem>
          <SideNavigationItem href="#settings" icon="setting-2">
            Settings
          </SideNavigationItem>
        </SideNavigationSection>
      </SideNavigation>
      <div className="flex min-w-0 flex-1 flex-col gap-24 py-8">{children}</div>
    </div>
  );
}

/* ---- 1. Filter claims by status ---- */

type ClaimStatus = "Approved" | "Pending" | "Rejected";
const CLAIM_BADGE: Record<ClaimStatus, BadgeVariant> = { Approved: "success", Pending: "warning", Rejected: "error" };
const CLAIMS: { id: string; facility: string; date: string; amount: string; status: ClaimStatus }[] = [
  { id: "CL-2026-0412", facility: "King Faisal Hospital", date: "24 Nov 2026", amount: "48,500 RWF", status: "Pending" },
  { id: "CL-2026-0398", facility: "CHUK", date: "17 Nov 2026", amount: "12,000 RWF", status: "Approved" },
  { id: "CL-2026-0377", facility: "Kibagabaga Hospital", date: "9 Nov 2026", amount: "7,800 RWF", status: "Rejected" },
  { id: "CL-2026-0351", facility: "Pharmacie Conseil", date: "2 Nov 2026", amount: "15,250 RWF", status: "Approved" },
  { id: "CL-2026-0329", facility: "Kacyiru Health Centre", date: "26 Oct 2026", amount: "3,400 RWF", status: "Pending" },
  { id: "CL-2026-0310", facility: "King Faisal Hospital", date: "18 Oct 2026", amount: "62,000 RWF", status: "Approved" },
];

function ClaimsScreen({ filtered }: { filtered: boolean }) {
  const rows = filtered ? CLAIMS.filter((c) => c.status === "Approved") : CLAIMS;
  return (
    <Shell current="claims">
      <PageHeader titleAs="h2" title="Claims" description="Medical claims you sent to RSSB and where each one stands." actions={<Button leadingIcon="add">New claim</Button>} />
      <div className="flex items-center gap-12">
        <span data-demo="filter" className="flex">
          <SegmentedControl aria-label="Status" value={filtered ? "approved" : "all"}>
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="pending">Pending</SegmentedControlItem>
            <SegmentedControlItem value="approved">
              <span data-demo="approved">Approved</span>
            </SegmentedControlItem>
            <SegmentedControlItem value="rejected">Rejected</SegmentedControlItem>
          </SegmentedControl>
        </span>
        <Badge variant="primary">New</Badge>
      </div>
      <Table responsive="scroll">
        <TableCaption visuallyHidden>Claims</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Claim</TableHead>
            <TableHead>Facility</TableHead>
            <TableHead>Date</TableHead>
            <TableHead align="end">Amount</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((c) => (
            <TableRow key={c.id}>
              <TableCell primary>{c.id}</TableCell>
              <TableCell>{c.facility}</TableCell>
              <TableCell>{c.date}</TableCell>
              <TableCell align="end">{c.amount}</TableCell>
              <TableCell>
                <Badge variant={CLAIM_BADGE[c.status]}>{c.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Shell>
  );
}

const claimsRender = (phase: number) => <ClaimsScreen filtered={phase > 0} />;

/** Claims list: zoom into the new status filter, tap Approved, the list narrows. */
export function ClaimFiltersDemo({ at }: { at?: number }) {
  return (
    <DemoScreen
      camera={[
        { at: 0, zoom: 1 },
        { at: 0.15, zoom: 1 },
        { at: 0.38, zoom: 2.2, focus: "filter" },
        { at: 0.72, zoom: 2.2, focus: "filter" },
        { at: 0.92, zoom: 1 },
      ]}
      ring={{ target: "filter", from: 0.3, to: 0.58 }}
      pointer={{ target: "approved", start: 0.42, press: 0.54, leave: 0.66 }}
      phases={[0.57]}
      still={0}
      render={claimsRender}
      at={at}
    />
  );
}

/* ---- 2. Download statements as PDF ---- */

const STATEMENTS = [
  { month: "November 2026", employer: "Umucyo Builders Ltd", amount: "36,000 RWF" },
  { month: "October 2026", employer: "Umucyo Builders Ltd", amount: "36,000 RWF" },
  { month: "September 2026", employer: "Umucyo Builders Ltd", amount: "34,500 RWF" },
  { month: "August 2026", employer: "Umucyo Builders Ltd", amount: "34,500 RWF" },
  { month: "July 2026", employer: "Umucyo Builders Ltd", amount: "34,500 RWF" },
];

function StatementsScreen({ phase }: { phase: number }) {
  return (
    <Shell current="statements">
      <PageHeader titleAs="h2" title="Statements" description="Your monthly contribution statements from every employer." />
      {phase >= 2 && (
        <Alert variant="success" title="Statement downloaded">
          October 2026 statement saved as a PDF in your downloads.
        </Alert>
      )}
      <Table responsive="scroll">
        <TableCaption visuallyHidden>Statements</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead>Employer</TableHead>
            <TableHead align="end">Contribution</TableHead>
            <TableHead align="end">File</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {STATEMENTS.map((s, i) => (
            <TableRow key={s.month}>
              <TableCell primary>{s.month}</TableCell>
              <TableCell>{s.employer}</TableCell>
              <TableCell align="end">{s.amount}</TableCell>
              <TableCell align="end">
                {i === 1 ? (
                  <span data-demo="download" className="inline-flex">
                    <Button variant="outline" size="sm" leadingIcon="document-download" loading={phase === 1}>
                      Download PDF
                    </Button>
                  </span>
                ) : (
                  <Button variant="outline" size="sm" leadingIcon="document-download">
                    Download PDF
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Shell>
  );
}

const statementsRender = (phase: number) => <StatementsScreen phase={phase} />;

/** Statements: zoom into the new Download PDF button on October, tap it, the download is confirmed. */
export function StatementPdfDemo({ at }: { at?: number }) {
  return (
    <DemoScreen
      camera={[
        { at: 0, zoom: 1 },
        { at: 0.15, zoom: 1 },
        { at: 0.38, zoom: 2, focus: "download" },
        { at: 0.68, zoom: 2, focus: "download" },
        { at: 0.9, zoom: 1 },
      ]}
      ring={{ target: "download", from: 0.3, to: 0.58 }}
      pointer={{ target: "download", start: 0.42, press: 0.54, leave: 0.64 }}
      phases={[0.56, 0.68]}
      still={0}
      render={statementsRender}
      at={at}
    />
  );
}

/* ---- 3. Add dependants online ---- */

const DEPENDANTS: { name: string; relation: string; status: string; tone: BadgeVariant }[] = [
  { name: "Ishimwe Grace", relation: "Daughter", status: "Covered", tone: "success" },
  { name: "Mugisha Eric", relation: "Son", status: "Covered", tone: "success" },
];

function DependantsScreen({ added }: { added: boolean }) {
  const people = added ? [...DEPENDANTS, { name: "Uwase Diane", relation: "Spouse", status: "In review", tone: "warning" as BadgeVariant }] : DEPENDANTS;
  return (
    <Shell current="dependants">
      <PageHeader
        titleAs="h2"
        title="Dependants"
        description="People covered by your medical scheme."
        actions={
          <span data-demo="add" className="inline-flex">
            <Button leadingIcon="user-add">Add dependant</Button>
          </span>
        }
      />
      <Card variant="outline" padding="md">
        <ul className="m-0 flex list-none flex-col gap-16 p-0">
          {people.map((d) => (
            <li key={d.name} className="flex items-center gap-12">
              <Avatar size="md" name={d.name} decorative />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-content-bold text-primary">{d.name}</span>
                <span className="text-caption-regular text-secondary">{d.relation}</span>
              </div>
              <Badge variant={d.tone}>{d.status}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </Shell>
  );
}

const dependantsRender = (phase: number) => <DependantsScreen added={phase > 0} />;

/** Dependants: zoom into the new Add dependant button, tap it, the new person joins the list in review. */
export function DependantsDemo({ at }: { at?: number }) {
  return (
    <DemoScreen
      camera={[
        { at: 0, zoom: 1 },
        { at: 0.15, zoom: 1 },
        { at: 0.38, zoom: 2.2, focus: "add" },
        { at: 0.62, zoom: 2.2, focus: "add" },
        { at: 0.85, zoom: 1 },
      ]}
      ring={{ target: "add", from: 0.3, to: 0.58 }}
      pointer={{ target: "add", start: 0.42, press: 0.54, leave: 0.64 }}
      phases={[0.58]}
      still={0}
      render={dependantsRender}
      at={at}
    />
  );
}
