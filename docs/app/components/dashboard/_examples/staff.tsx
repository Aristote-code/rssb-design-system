"use client";

import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";
import { Chart } from "@/registry/ui/chart";
import { Grid } from "@/registry/ui/grid";
import { PageHeader } from "@/registry/ui/page-header";
import { StatCard } from "@/registry/ui/stat-card";

/* L6 Dashboard, staff: the work waiting for this officer as the page's one hero block with its next
   step, the figures of the team's week as fill tiles, the queues as shortcuts (fill tiles inside the
   card: no edge inside an edge) and one chart of the trend. */
export function OfficerOverview() {
  return (
    <>
      <PageHeader title="Dashboard" hideTitle />
      <StatCard
        variant="banner"
        icon="task-square"
        label="Cases waiting for you"
        value="14"
        description="4 are older than 10 days. Start with the oldest."
        action={<Button trailingIcon="arrow-right">Open my queue</Button>}
      />
      <Grid as="ul" columns={4} aria-label="This week">
        <li className="grid"><StatCard icon="document-text" label="Received this week" value="86" change="12" trend="up" tone="neutral" changeContext="vs last week" /></li>
        <li className="grid"><StatCard icon="tick-circle" label="Decided this week" value="71" change="5" trend="up" tone="positive" changeContext="vs last week" /></li>
        <li className="grid"><StatCard icon="clock" label="Older than 10 days" value="9" change="3" trend="down" tone="positive" changeContext="vs last week" /></li>
        <li className="grid"><StatCard icon="message-text" label="Waiting on members" value="23" changeContext="Documents asked for" /></li>
      </Grid>
      <Grid columns={2} gap={24}>
        <Card>
          <CardHeader>
            <CardTitle as="h2">Queues</CardTitle>
          </CardHeader>
          <ul aria-label="Queues" className="m-0 flex list-none flex-col gap-8 p-0">
            <li>
              <Card variant="subtle" padding="md">
                <CardHeader>
                  <CardTitle href="#unassigned">Unassigned</CardTitle>
                  <CardDescription>12 cases, oldest 6 days</CardDescription>
                </CardHeader>
              </Card>
            </li>
            <li>
              <Card variant="subtle" padding="md">
                <CardHeader>
                  <CardTitle href="#overdue">Overdue</CardTitle>
                  <CardDescription>2 cases past their target date</CardDescription>
                </CardHeader>
              </Card>
            </li>
          </ul>
        </Card>
        <Card>
          <Chart
            hideSummary
            title="Decisions by week"
            summary="The team decided between 58 and 71 cases a week over the last four weeks."
            categoryLabel="Week"
            size="sm"
            series={[{ key: "decided", label: "Decided" }]}
            data={[
              { label: "2 Nov", values: { decided: 58 } },
              { label: "9 Nov", values: { decided: 64 } },
              { label: "16 Nov", values: { decided: 66 } },
              { label: "23 Nov", values: { decided: 71 } },
            ]}
          />
        </Card>
      </Grid>
    </>
  );
}
