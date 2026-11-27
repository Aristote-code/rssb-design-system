import { Avatar } from "@/registry/ui/avatar";

const ROWS = [
  { month: "November 2026", employer: "Umucyo Builders Ltd", amount: "45,000 RWF" },
  { month: "October 2026", employer: "Umucyo Builders Ltd", amount: "45,000 RWF" },
  { month: "September 2026", employer: "Isoko Health Centre", amount: "38,250 RWF" },
];

export function ContributionsByEmployer() {
  return (
    <div role="region" aria-label="Your contributions" tabIndex={0} className="w-full overflow-x-auto focus-visible:focus-ring">
      <table className="w-full border-collapse text-left">
        <caption className="pb-8 text-left text-caption-bold text-secondary">Your contributions</caption>
        <thead>
          <tr className="border-b border-default bg-subtle">
            <th scope="col" className="px-12 py-8 text-caption-bold text-secondary">
              Month
            </th>
            <th scope="col" className="px-12 py-8 text-caption-bold text-secondary">
              Employer
            </th>
            <th scope="col" className="px-12 py-8 text-right text-caption-bold text-secondary">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.month} className="border-b border-default">
              <th scope="row" className="whitespace-nowrap px-12 py-8 text-caption-regular text-primary">
                {r.month}
              </th>
              <td className="px-12 py-8">
                <span className="flex items-center gap-8 text-caption-regular text-primary">
                  <Avatar size="xs" kind="organisation" name={r.employer} decorative />
                  {r.employer}
                </span>
              </td>
              <td className="whitespace-nowrap px-12 py-8 text-right text-caption-regular text-primary">{r.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
