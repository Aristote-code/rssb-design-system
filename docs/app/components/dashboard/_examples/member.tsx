"use client";

import { Badge, badgeStatusVariants } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { Grid } from "@/registry/ui/grid";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";
import { MemberSummary } from "@/registry/ui/member-summary";
import { MonthStatus, type MonthStatusMonth } from "@/registry/ui/month-status";
import { PageHeader } from "@/registry/ui/page-header";
import { PopoverBody, PopoverDetailRow, PopoverFooter, PopoverHeader, PopoverStatusRow } from "@/registry/ui/popover";
import { StatCard } from "@/registry/ui/stat-card";

/* The last twelve months of pension contributions: every month paid, November not due yet. */
/* The due month opens its detail: the employer, the period, the status, and one way to report a problem. */
const novemberDetails = (
  <>
    <PopoverHeader title="Contribution details" description="November 2026, from your employer" />
    <PopoverBody>
      <PopoverDetailRow icon="buildings" strong>
        Umucyo Builders Ltd
      </PopoverDetailRow>
      <PopoverDetailRow icon="calendar">Working period: 8 Aug 2020 to today</PopoverDetailRow>
      <PopoverStatusRow label="Status">
        <Badge variant="warning">No contribution paid yet</Badge>
      </PopoverStatusRow>
    </PopoverBody>
    <PopoverFooter>
      <Button leadingIcon="message-question">Report issue</Button>
    </PopoverFooter>
  </>
);
const contributions: MonthStatusMonth[] = [
  { year: 2025, month: 12, status: "paid" },
  ...Array.from({ length: 11 }, (_, i): MonthStatusMonth => (i === 10 ? { year: 2026, month: 11, status: "due", details: novemberDetails } : { year: 2026, month: i + 1, status: "paid" })),
];

/* L6 Dashboard, member on a phone: who they are and whether they are covered (the page's one tinted
   hero), the thing to do now, two figures, the latest claims.
   No chart: one number says it. The Bottom navigation takes the member to the rest. */
export function MemberHome() {
  return (
    <>
      <PageHeader title="Home" hideTitle />
      <MemberSummary
        name="Habimana Eric"
        status={{ label: "Medical cover active", tone: "success" }}
        facts={[
          { label: "RSSB number", value: "10512288K", copyable: true },
          { label: "National ID", value: "1 1990 8 0145521 0 31", copyValue: "1199080145521031", copyable: true, sensitive: true },
          { label: "Phone", value: "+250 722 400 118", copyValue: "+250722400118", copyable: true, sensitive: true },
          { label: "Date of birth", value: "4 Jul 1990" },
        ]}
      />
      <Card>
        <CardHeader>
          <CardTitle as="h2">Your maternity leave claim needs a document</CardTitle>
          <CardDescription>Add your child&apos;s birth certificate so we can pay your leave.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild>
            <a href="#claim-0142">Add document</a>
          </Button>
        </CardFooter>
      </Card>
      <Grid as="ul" columns={2} aria-label="Your figures">
        <li className="grid"><StatCard icon="wallet-money" label="Pension savings (RWF)" value="1,284,000" changeContext="Paid every month in 2026" /></li>
        <li className="grid"><StatCard icon="health" label="Medical cover" value="Active" changeContext="Until 30 June 2027" /></li>
      </Grid>
      <Card>
        <CardHeader>
          <CardTitle as="h2">Your contributions</CardTitle>
        </CardHeader>
        <MonthStatus months={contributions} label="Your pension contributions, December 2025 to November 2026" />
        <CardFooter>
          <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
            <a href="#statement">See your statement</a>
          </Button>
        </CardFooter>
      </Card>
      <ListRowCardGroup aria-label="Recent claims">
        <ListRowCard href="#claim-0142" icon="receipt-text" title="Maternity leave" description="CLM-2026-0142 · Sent 12 Nov 2026" badge={<Badge variant={badgeStatusVariants["changes-requested"]} showDot>Changes requested</Badge>} />
        <ListRowCard href="#claim-0117" icon="receipt-text" title="Medical refund" description="CLM-2026-0117 · Sent 3 Oct 2026" badge={<Badge variant={badgeStatusVariants.paid} showDot>Paid</Badge>} />
      </ListRowCardGroup>
    </>
  );
}
