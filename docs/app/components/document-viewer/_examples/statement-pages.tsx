import type { DocumentViewerPage } from "@/registry/ui/document-viewer";

/* A contribution statement drawn as React pages (a product would pass its server-rendered page
   images, or pages rendered by pdf.js). Each page is laid out at 640 wide; the viewer scales it. */
const MONTHS = [
  ["January 2026", "34,500"],
  ["February 2026", "34,500"],
  ["March 2026", "34,500"],
  ["April 2026", "34,500"],
  ["May 2026", "36,000"],
  ["June 2026", "36,000"],
  ["July 2026", "36,000"],
  ["August 2026", "36,000"],
  ["September 2026", "36,000"],
  ["October 2026", "36,000"],
  ["November 2026", "36,000"],
  ["December 2026", "36,000"],
];

function StatementPage({ page, count, rows, total }: { page: number; count: number; rows: string[][]; total?: string }) {
  return (
    <div className="flex min-h-[calc(var(--rssb-dialog-lg-width)*1.414)] flex-col gap-24 p-48 text-caption-regular text-primary">
      <div className="flex items-start justify-between gap-16">
        <div className="flex flex-col gap-4">
          <span className="text-feature-bold">Rwanda Social Security Board</span>
          <span className="text-secondary">Pension contribution statement</span>
        </div>
        <span className="text-secondary">
          Page {page} of {count}
        </span>
      </div>
      {page === 1 ? (
        <div className="grid grid-cols-2 gap-12">
          <div className="flex flex-col gap-4">
            <span className="text-secondary">Member</span>
            <span className="text-caption-medium">Uwase Mutoni, RSSB-1048 2291</span>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-secondary">Period</span>
            <span className="text-caption-medium">1 January to 31 December 2026</span>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-secondary">Employer</span>
            <span className="text-caption-medium">Umucyo Builders Ltd</span>
          </div>
          <div className="flex flex-col gap-4">
            <span className="text-secondary">Issued</span>
            <span className="text-caption-medium">5 January 2027</span>
          </div>
        </div>
      ) : null}
      <div className="flex flex-col">
        <div className="grid grid-cols-2 gap-12 border-b border-default py-8 text-caption-medium text-secondary">
          <span>Month</span>
          <span className="text-end">Contribution (RWF)</span>
        </div>
        {rows.map(([month, amount]) => (
          <div key={month} className="grid grid-cols-2 gap-12 border-b border-default py-8">
            <span>{month}</span>
            <span className="text-end tabular-nums">{amount}</span>
          </div>
        ))}
        {total ? (
          <div className="grid grid-cols-2 gap-12 py-8 text-caption-bold">
            <span>Total</span>
            <span className="text-end tabular-nums">{total}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export const statementPages: DocumentViewerPage[] = [
  { content: <StatementPage page={1} count={3} rows={MONTHS.slice(0, 4)} /> },
  { content: <StatementPage page={2} count={3} rows={MONTHS.slice(4, 9)} /> },
  { content: <StatementPage page={3} count={3} rows={MONTHS.slice(9)} total="426,000" /> },
];
