"use client";

import { Badge, badgeStatusVariants } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { Grid } from "@/registry/ui/grid";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";
import { PageHeader } from "@/registry/ui/page-header";
import { StatCard } from "@/registry/ui/stat-card";

/* L6 Dashboard, member on a phone: the thing to do now first, two figures, the latest claims.
   No chart: one number says it. The Bottom navigation takes the member to the rest. */
export function MemberHome() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Home" description="Your contributions, claims and medical cover." />
      <Card>
        <CardHeader>
          <CardTitle as="h3">Your maternity leave claim needs a document</CardTitle>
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
      <ListRowCardGroup aria-label="Recent claims">
        <ListRowCard href="#claim-0142" icon="receipt-text" title="Maternity leave" description="CLM-2026-0142 · Sent 12 Nov 2026" badge={<Badge variant={badgeStatusVariants["changes-requested"]} showDot>Changes requested</Badge>} />
        <ListRowCard href="#claim-0117" icon="receipt-text" title="Medical refund" description="CLM-2026-0117 · Sent 3 Oct 2026" badge={<Badge variant={badgeStatusVariants.paid} showDot>Paid</Badge>} />
      </ListRowCardGroup>
    </div>
  );
}
