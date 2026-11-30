import { Badge, type BadgeVariant } from "@/registry/ui/badge";

const MONTHS: { id: string; period: string; amount: string; status: string; variant: BadgeVariant }[] = [
  { id: "2026-11", period: "November 2026", amount: "45,000 RWF", status: "Due soon", variant: "warning" },
  { id: "2026-10", period: "October 2026", amount: "45,000 RWF", status: "Processing", variant: "primary" },
  { id: "2026-09", period: "September 2026", amount: "42,500 RWF", status: "Overdue", variant: "error" },
  { id: "2026-08", period: "August 2026", amount: "42,500 RWF", status: "Paid", variant: "success" },
  { id: "2026-07", period: "July 2026", amount: "42,500 RWF", status: "Paid", variant: "success" },
];

export function MonthlyContributions() {
  return (
    <div role="region" aria-labelledby="contributions-caption" tabIndex={0} className="w-full overflow-x-auto focus-visible:focus-ring">
      {/* RSSB-GAP: Table component. A plain table until the RSSB Table exists. */}
      <table className="w-full border-collapse text-start font-sans">
        <caption id="contributions-caption" className="pb-8 text-start text-caption-bold text-secondary">Pension contributions</caption>
        <thead>
          <tr className="border-b border-default bg-subtle">
            <th scope="col" className="px-12 py-8 text-start text-caption-bold text-primary">
              Month
            </th>
            <th scope="col" className="px-12 py-8 text-end text-caption-bold text-primary">
              Amount
            </th>
            <th scope="col" className="px-12 py-8 text-start text-caption-bold text-primary">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {MONTHS.map((m) => (
            <tr key={m.id} className="border-b border-default">
              <th scope="row" className="whitespace-nowrap px-12 py-8 text-start text-caption-regular text-primary">
                {m.period}
              </th>
              <td className="whitespace-nowrap px-12 py-8 text-end text-caption-regular text-primary">{m.amount}</td>
              <td className="px-12 py-8">
                <Badge variant={m.variant} showDot>
                  {m.status}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
