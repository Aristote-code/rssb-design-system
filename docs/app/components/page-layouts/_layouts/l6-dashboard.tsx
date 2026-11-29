"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { Grid } from "@/registry/ui/grid";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";
import { PageHeader } from "@/registry/ui/page-header";
import { StatCard } from "@/registry/ui/stat-card";
import { LayoutShell } from "./shell";

/* L6 Dashboard: PageHeader, a row of figures, the one thing to do now, recent items. */
export function DashboardLayout() {
  return (
    <LayoutShell id="l6" variant="member" current="home">
      <PageHeader titleAs="h2" title="Home" description="Your contributions, claims and medical cover." />
      <Grid as="ul" columns={2} aria-label="Your figures">
        <li className="grid"><StatCard icon="wallet-money" label="Pension contributions (RWF)" value="1,284,000" changeContext="Paid every month in 2026" /></li>
        <li className="grid"><StatCard icon="health" label="Medical cover" value="Active" changeContext="Until 30 June 2027" /></li>
      </Grid>
      <Card>
        <CardHeader>
          <CardTitle as="h3">Your maternity leave claim needs a document</CardTitle>
          <CardDescription>Add your child's birth certificate so we can pay your leave.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild variant="link" size="sm" trailingIcon="arrow-right"><a href="#l6-claims">Add document</a></Button>
        </CardFooter>
      </Card>
      <ListRowCardGroup aria-label="Recent claims">
        <ListRowCard href="#l6-claim-1" icon="receipt-text" title="Medical refund" description="CLM-2026-0117 · Sent 3 Oct 2026" badge={<Badge variant="success" showDot>Paid</Badge>} />
      </ListRowCardGroup>
    </LayoutShell>
  );
}
