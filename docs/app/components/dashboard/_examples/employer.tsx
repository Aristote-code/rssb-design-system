"use client";

import { Alert } from "@/registry/ui/alert";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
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
    <div className="flex flex-col gap-24">
      <PageHeader titleAs="h2" title="Dashboard" description="What Umucyo Builders Ltd owes, has paid and must send next." />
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
          <CardHeader>
            <CardTitle as="h3" size="lg">Contributions paid</CardTitle>
          </CardHeader>
          <Chart
            hideTitle
            title="Contributions paid, last six months"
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
        <Table toolbar={<TableToolbar label="Recent declarations" title="Recent declarations" titleAs="h3"><Link href="#declarations" variant="standalone" size="sm">View all</Link></TableToolbar>}>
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
              <TableCell primary>October 2026</TableCell>
              <TableCell align="end">2,096,500</TableCell>
              <TableCell><Badge variant="success" showDot>Paid</Badge></TableCell>
            </TableRow>
            <TableRow>
              <TableCell primary>September 2026</TableCell>
              <TableCell align="end">2,012,500</TableCell>
              <TableCell><Badge variant="success" showDot>Paid</Badge></TableCell>
            </TableRow>
            <TableRow>
              <TableCell primary>August 2026</TableCell>
              <TableCell align="end">1,988,000</TableCell>
              <TableCell><Badge variant="success" showDot>Paid</Badge></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Grid>
    </div>
  );
}
