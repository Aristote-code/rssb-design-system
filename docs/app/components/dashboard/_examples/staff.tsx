"use client";

import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { Chart } from "@/registry/ui/chart";
import { Grid } from "@/registry/ui/grid";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";
import { PageHeader } from "@/registry/ui/page-header";
import { StatCard } from "@/registry/ui/stat-card";

/* L6 Dashboard, staff: the work waiting for this officer as the banner with its next step, the
   figures of the team's week, the queues as shortcuts and one chart of the trend. */
export function OfficerOverview() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Dashboard" description="Your work and the benefits team's week." />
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
            <CardTitle as="h3">Queues</CardTitle>
          </CardHeader>
          <ListRowCardGroup aria-label="Queues">
            <ListRowCard href="#unassigned" icon="clipboard-text" title="Unassigned" description="12 cases, oldest 6 days" />
            <ListRowCard href="#overdue" icon="clock" title="Overdue" description="2 cases past their target date" />
          </ListRowCardGroup>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle as="h3">Decisions</CardTitle>
          </CardHeader>
          <Chart
            hideTitle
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
    </div>
  );
}
