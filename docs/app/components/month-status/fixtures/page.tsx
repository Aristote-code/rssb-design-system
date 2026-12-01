import type { Metadata } from "next";
import { MonthStatus, type MonthState, type MonthStatusMonth } from "@/registry/ui/month-status";
import { MonthDetails } from "../_examples/details";

/** Test fixture (not in the nav, not indexed): every state, 6, 12 and 24 months, links and words, one per [data-case] cell. */
export const metadata: Metadata = { title: "Month status fixtures", robots: { index: false } };

const year = (y: number, pick: (m: number) => MonthState, href = false): MonthStatusMonth[] =>
  Array.from({ length: 12 }, (_, i) => ({ year: y, month: i + 1, status: pick(i + 1), ...(href ? { href: `#m-${y}-${i + 1}` } : {}) }));

const twelve: MonthStatusMonth[] = [
  { year: 2025, month: 12, status: "paid" },
  ...year(2026, (m) => (m === 3 || m === 7 ? "missed" : m === 11 ? "due" : "paid")).slice(0, 11),
];

export default function MonthStatusFixtures() {
  return (
    <main id="main" className="flex flex-col gap-40 py-24">
      <h1>Month status fixtures</h1>
      <div data-case="twelve">
        <MonthStatus id="fx-twelve" months={twelve} label="Contributions, December 2025 to November 2026" />
      </div>
      <div data-case="states">
        <MonthStatus months={year(2026, (m) => (m <= 3 ? "paid" : m <= 6 ? "due" : m <= 9 ? "missed" : "none"))} label="Every state" />
      </div>
      <div data-case="links">
        <MonthStatus months={year(2026, (m) => (m === 4 ? "missed" : "paid"), true)} label="Declarations in 2026" />
      </div>
      <div data-case="six">
        <MonthStatus months={year(2026, () => "paid").slice(5, 11)} label="June to November 2026" />
      </div>
      <div data-case="twenty-four">
        <MonthStatus months={[...year(2025, (m) => (m === 6 ? "missed" : "paid")), ...year(2026, (m) => (m === 12 ? "none" : "paid"))]} label="2025 and 2026" />
      </div>
      <div data-case="details">
        <MonthDetails />
      </div>
      <div data-case="own-summary">
        <MonthStatus months={year(2026, () => "paid")} summary="Every month of 2026 is paid." label="2026" />
      </div>
    </main>
  );
}
