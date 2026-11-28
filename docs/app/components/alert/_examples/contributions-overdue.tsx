import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

const ROWS = [
  { month: "November 2026", amount: "45,000 RWF", status: "Due 15 December" },
  { month: "October 2026", amount: "45,000 RWF", status: "Overdue" },
];

export function ContributionsWithAlert() {
  return (
    <section className="grid gap-16">
      <h3 className="text-feature-bold text-primary">Contributions</h3>
      <Alert
        variant="error"
        title="October contribution overdue"
        actions={
          <Button variant="link" size="sm">
            Pay 45,000 RWF
          </Button>
        }
      >
        Pay it now to stop the penalty growing.
      </Alert>
      <ul className="grid">
        {ROWS.map((r) => (
          <li key={r.month} className="flex flex-wrap justify-between gap-8 border-b border-default py-12 text-content-regular text-primary">
            <span>{r.month}</span>
            <span>
              {r.amount} · <span className="text-secondary">{r.status}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
