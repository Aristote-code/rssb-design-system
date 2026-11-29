"use client";

import { CouldNotLoadIllustration, NoAccessIllustration, NoContributionsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { Chart } from "@/registry/ui/chart";
import { EmptyState } from "@/registry/ui/empty-state";
import { Grid } from "@/registry/ui/grid";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

/* Loading: each card loads on its own, in its own shape. Never one spinner for the whole page. */
export function DashboardLoading() {
  return (
    <SkeletonGroup label="Loading your figures">
      <Grid columns={3}>
        <Skeleton shape="block" className="h-control-lg-height" />
        <Skeleton shape="block" className="h-control-lg-height" />
        <Skeleton shape="block" className="h-control-lg-height" />
      </Grid>
    </SkeletonGroup>
  );
}

/* Nothing yet (a new employer): the card keeps its place and says how it fills. */
export function DashboardEmpty() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h4">Contributions paid</CardTitle>
      </CardHeader>
      <EmptyState
        size="sm"
        titleAs="h4"
        media={<NoContributionsIllustration />}
        title="No contributions yet"
        description="Your first payment shows here after your first declaration."
        actions={<Button variant="secondary">Start a declaration</Button>}
      />
    </Card>
  );
}

/* One card could not load: the rest of the dashboard still works. */
export function DashboardCardError() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h4">Recent declarations</CardTitle>
      </CardHeader>
      <EmptyState
        size="sm"
        variant="error"
        titleAs="h4"
        media={<CouldNotLoadIllustration />}
        title="Declarations could not load"
        description="Your figures above are up to date. Try again in a moment."
        actions={<Button variant="secondary" leadingIcon="refresh">Try again</Button>}
      />
    </Card>
  );
}

/* No data for the period chosen: the chart says so in its own frame. */
export function DashboardNoData() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h4">Contributions paid in 2025</CardTitle>
      </CardHeader>
      <Chart
        hideTitle
        title="Contributions paid in 2025"
        summary="No contributions were paid in 2025."
        categoryLabel="Month"
        state="empty"
        series={[{ key: "paid", label: "Paid" }]}
        data={[]}
      />
    </Card>
  );
}

/* A part the person may not see (payments, for an HR assistant): say who can. */
export function DashboardNoAccess() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h4">Payments</CardTitle>
      </CardHeader>
      <EmptyState size="sm" titleAs="h4" media={<NoAccessIllustration />} title="Payments are for administrators" description="Ask Uwase Mutoni, your administrator, to see or make payments." />
    </Card>
  );
}
