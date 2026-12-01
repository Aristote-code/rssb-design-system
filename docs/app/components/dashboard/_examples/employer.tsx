"use client";

import { Alert } from "@/registry/ui/alert";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardHeader, CardMedia, CardTitle } from "@/registry/ui/card";
import { Chart } from "@/registry/ui/chart";
import { Grid } from "@/registry/ui/grid";
import { Link } from "@/registry/ui/link";
import { PageHeader } from "@/registry/ui/page-header";
import { StatCard } from "@/registry/ui/stat-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";

/* L6 Dashboard, employer: the one thing to do now (the declaration due), three figures that lead
   somewhere, the trend people ask about, and the latest declarations with the way to all of them. */
export function EmployerDashboard() {
  return (
    <>
      <PageHeader title="Dashboard" hideTitle />
      <Alert variant="warning" title="November declaration is due in 4 days" actions={<Button size="sm" variant="link" trailingIcon="arrow-right">Start declaration</Button>}>
        Declare your employees&apos; salaries by 15 December 2026 to avoid a penalty.
      </Alert>
      <Grid as="ul" columns={3} aria-label="Your figures">
        <li className="grid">
          <StatCard icon="profile-2user" label="Employees declared" value="24" changeContext="In October 2026" action={<Link href="#employees" variant="standalone" size="sm">View all</Link>} />
        </li>
        <li className="grid">
          <StatCard icon="wallet-money" label="Contributions due (RWF)" value="2,184,000" changeContext="By 15 December 2026" action={<Link href="#payments" variant="standalone" size="sm">Pay now</Link>} />
        </li>
        <li className="grid">
          <StatCard icon="receipt-text" label="Last payment (RWF)" value="2,096,500" changeContext="Paid 14 Nov 2026" />
        </li>
      </Grid>
      <Grid columns={2} gap={24}>
        <Card>
          <Chart
            hideSummary
            title="Contributions paid"
            summary="Contributions grew from 1.9 million to 2.1 million RWF a month as two employees joined."
            categoryLabel="Month"
            unit="RWF"
            valueFormat="compact"
            size="sm"
            series={[{ key: "paid", label: "Paid" }]}
            data={[
              { label: "Jun", values: { paid: 1904000 } },
              { label: "Jul", values: { paid: 1904000 } },
              { label: "Aug", values: { paid: 1988000 } },
              { label: "Sep", values: { paid: 2012500 } },
              { label: "Oct", values: { paid: 2096500 } },
              { label: "Nov", values: { paid: 2096500 } },
            ]}
          />
        </Card>
        <Table toolbar={<TableToolbar label="Recent declarations" title="Recent declarations" titleAs="h2"><Link href="#declarations" variant="standalone" size="sm">View all</Link></TableToolbar>}>
          <TableCaption visuallyHidden>Recent declarations</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead align="end">Amount (RWF)</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell primary>Oct 2026</TableCell>
              <TableCell align="end">2,096,500</TableCell>
              <TableCell><Badge variant="success" showDot>Paid</Badge></TableCell>
            </TableRow>
            <TableRow>
              <TableCell primary>Sep 2026</TableCell>
              <TableCell align="end">2,012,500</TableCell>
              <TableCell><Badge variant="success" showDot>Paid</Badge></TableCell>
            </TableRow>
            <TableRow>
              <TableCell primary>Aug 2026</TableCell>
              <TableCell align="end">1,988,000</TableCell>
              <TableCell><Badge variant="success" showDot>Paid</Badge></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Grid>
      {/* News for a building company: a picture earns its place here (a site, a ladder). Each card is one link. */}
      <section aria-labelledby="employer-news" className="flex flex-col gap-16">
        {/* The same style as the page's other section titles (the Chart title and the TableToolbar title, content-bold): one section-title style per page. */}
        <h2 id="employer-news" className="m-0 text-content-bold text-primary">
          From RSSB
        </h2>
        <Grid as="ul" columns={3} aria-labelledby="employer-news">
          <li className="grid">
            <Card as="article" media={<CardMedia src="/modal/evidence-scaffold.jpg" decorative />}>
              <CardHeader>
                <CardTitle href="#news-site-safety">Site safety checks start in January</CardTitle>
                <CardDescription>28 Nov 2026</CardDescription>
              </CardHeader>
            </Card>
          </li>
          <li className="grid">
            <Card as="article" media={<CardMedia src="/modal/evidence-ladder.jpg" decorative />}>
              <CardHeader>
                <CardTitle href="#news-ladders">Five checks before you climb a ladder</CardTitle>
                <CardDescription>14 Nov 2026</CardDescription>
              </CardHeader>
            </Card>
          </li>
          <li className="grid">
            <Card as="article" media={<CardMedia src="/modal/evidence-floor.jpg" decorative />}>
              <CardHeader>
                <CardTitle href="#news-wet-floors">Wet floors cause one fall in three</CardTitle>
                <CardDescription>2 Nov 2026</CardDescription>
              </CardHeader>
            </Card>
          </li>
        </Grid>
      </section>
    </>
  );
}
