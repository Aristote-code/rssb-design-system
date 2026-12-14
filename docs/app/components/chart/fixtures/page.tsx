import type { Metadata } from "next";
import { Chart, type ChartSize } from "@/registry/ui/chart";
import { StatCard } from "@/registry/ui/stat-card";

/** Test fixture (not in the nav, not indexed): every variant, orientation, size and state, one per [data-case] cell, for tests/chart.test.mjs. */
export const metadata: Metadata = { title: "Chart fixtures", robots: { index: false } };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthly = MONTHS.map((label, i) => ({ label, values: { amount: (30 + i) * 1e9 } }));
const one = [{ key: "amount", label: "Contributions" }];
const five = [
  { key: "a", label: "Pharmacy" },
  { key: "b", label: "Health centre" },
  { key: "c", label: "District hospital" },
  { key: "d", label: "Referral hospital" },
  { key: "e", label: "Private clinic" },
];
const quarters = ["Q1", "Q2", "Q3", "Q4"].map((label, i) => ({ label, values: { a: 40 + i, b: 30 + i, c: 20 + i, d: 10 + i, e: 15 + i } }));
const provinces = [
  { label: "Kigali City", values: { members: 412_870 } },
  { label: "Eastern Province", values: { members: 218_340 } },
  { label: "Southern Province", values: { members: 196_115 } },
];
const SIZES: ChartSize[] = ["sm", "md", "lg"];

export default function ChartFixtures() {
  return (
    <main id="main" className="flex max-w-dialog-xl-width flex-col gap-48 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Chart fixtures</h1>
      <div data-case="bar">
        <Chart orientation="vertical" title="Monthly contributions" summary="Contributions rose every month." categoryLabel="Month" unit="RWF" valueFormat="compact" series={one} data={monthly} />
      </div>
      <div data-case="bar-auto-long">
        <Chart title="Members by province" summary="Kigali City has the most members." categoryLabel="Province" series={[{ key: "members", label: "Members" }]} data={provinces} />
      </div>
      <div data-case="bar-horizontal">
        <Chart orientation="horizontal" title="Members by province" summary="Kigali City has the most members." categoryLabel="Province" series={[{ key: "members", label: "Members" }]} data={provinces} />
      </div>
      <div data-case="bar-grouped">
        <Chart title="Contributions by quarter" summary="2026 is above 2025 every quarter." categoryLabel="Quarter" series={[{ key: "x", label: "2025" }, { key: "y", label: "2026" }]} data={["Q1", "Q2", "Q3", "Q4"].map((label, i) => ({ label, values: { x: 80 + i, y: 90 + i } }))} />
      </div>
      <div data-case="bar-stacked">
        <Chart stacked title="Visits by facility type" summary="Pharmacies have the most visits." categoryLabel="Quarter" series={five} data={quarters} />
      </div>
      <div data-case="line">
        <Chart variant="line" area title="Pension payouts" summary="Payouts rose every month." categoryLabel="Month" unit="RWF" valueFormat="compact" series={[{ key: "amount", label: "Paid" }]} data={monthly} />
      </div>
      <div data-case="line-multi">
        <Chart
          variant="line"
          title="Payouts by benefit"
          summary="Old-age pensions are most of the payouts."
          categoryLabel="Month"
          series={[{ key: "a", label: "Old-age pension" }, { key: "b", label: "Survivor's benefit" }, { key: "c", label: "Invalidity" }]}
          data={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, values: { a: 70 + i, b: 22 + 2 * i, c: i === 2 ? null : 10 + i } }))}
        />
      </div>
      <div data-case="line-ymin">
        <Chart
          variant="line"
          area
          yMin={80}
          title="Delivery rate"
          summary="Between 89 and 97% of messages were delivered each day."
          categoryLabel="Day"
          valueFormat="percent"
          series={[{ key: "rate", label: "Delivered" }]}
          data={[95.1, 96.4, 89.2, 94.8, 97, 93.5, 96.2].map((rate, i) => ({ label: `${i + 8} Dec`, values: { rate } }))}
        />
      </div>
      <div data-case="line-ymin-below">
        <Chart variant="line" yMin={90} title="Delivery rate" summary="One day fell to 72%." categoryLabel="Day" valueFormat="percent" series={[{ key: "rate", label: "Delivered" }]} data={[95, 72, 96].map((rate, i) => ({ label: `${i + 8} Dec`, values: { rate } }))} />
      </div>
      <div data-case="bar-ymin">
        {/* yMin and yMax are for lines: on bars they are a type error, and ignored if they get through. */}
        {/* @ts-expect-error bars always start at 0 */}
        <Chart orientation="vertical" yMin={80} yMax={120} title="Delivery rate by scheme" summary="Every scheme delivered over 90%." categoryLabel="Scheme" valueFormat="percent" series={[{ key: "rate", label: "Delivered" }]} data={[96, 93, 91].map((rate, i) => ({ label: ["CBHI", "Pension", "EjoHeza"][i], values: { rate } }))} />
      </div>
      <div data-case="donut">
        <Chart
          variant="donut"
          title="Claims by status"
          summary="Most claims are paid."
          categoryLabel="Status"
          totalLabel="Claims"
          series={[{ key: "n", label: "Claims" }]}
          data={[
            { label: "Paid", colour: "success", icon: "status-success", values: { n: 600 } },
            { label: "In review", colour: "warning", icon: "status-warning", values: { n: 250 } },
            { label: "Rejected", colour: "error", icon: "status-error", values: { n: 150 } },
          ]}
        />
      </div>
      <div data-case="donut-sequential">
        <Chart variant="donut" palette="sequential" size="sm" title="Payments by days late" summary="Most employers pay on time." categoryLabel="Paid" series={[{ key: "n", label: "Employers" }]} data={["On time", "1 to 7 days", "8 to 30 days", "Over 30 days"].map((label, i) => ({ label, values: { n: 100 - i * 25 } }))} />
      </div>
      {SIZES.map((s) => (
        <div key={s} data-case={`size-${s}`}>
          <Chart size={s} orientation="vertical" title={`Size ${s}`} summary="Contributions by month." categoryLabel="Month" series={one} data={monthly.slice(0, 6)} />
        </div>
      ))}
      <div data-case="table">
        <Chart defaultView="table" stacked title="Visits by facility type" summary="Pharmacies have the most visits." categoryLabel="Quarter" series={five} data={quarters} />
      </div>
      <div data-case="loading">
        <Chart state="loading" title="Monthly contributions" summary="Loading." categoryLabel="Month" series={[]} data={[]} />
      </div>
      <div data-case="empty">
        <Chart state="empty" title="Monthly contributions" summary="No contributions this year." categoryLabel="Month" series={one} data={[]} />
      </div>
      <div data-case="stat-card" className="max-w-measure-narrow">
        <StatCard
          label="Claims received"
          value="10,405"
          change="28%"
          trend="up"
          tone="neutral"
          changeContext="vs October"
          chart={<Chart size="sm" hideTitle title="Claims by week" summary="Claims rose every week." categoryLabel="Week" series={[{ key: "n", label: "Claims" }]} data={["2 Nov", "9 Nov", "16 Nov", "23 Nov"].map((label, i) => ({ label, values: { n: 1800 + i * 150 } }))} />}
        />
      </div>
      <div data-case="kinyarwanda" lang="rw">
        <Chart title="Imisanzu ya buri kwezi" summary="Imisanzu yazamutse." categoryLabel="Ukwezi" series={[{ key: "amount", label: "Imisanzu" }]} data={monthly} text={{ viewTable: "Reba nk'imbonerahamwe", viewChart: "Reba nk'igishushanyo" }} />
      </div>
    </main>
  );
}
