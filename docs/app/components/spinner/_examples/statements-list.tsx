import { Button } from "@/registry/ui/button";
import { Spinner } from "@/registry/ui/spinner";

const statements = [
  { year: "2024", ready: false },
  { year: "2023", ready: true },
  { year: "2022", ready: true },
];

export function StatementsList() {
  return (
    <ul className="grid divide-y divide-default rounded-lg border border-default bg-surface">
      {statements.map((s) => (
        <li key={s.year} className="flex min-h-control-lg-height flex-wrap items-center justify-between gap-8 px-16 py-8">
          <span className="text-caption-medium text-primary">Statement for {s.year}</span>
          {s.ready ? (
            <Button variant="ghost" size="sm" leadingIcon="document-download">
              Download statement
            </Button>
          ) : (
            <Spinner size={16} label="Preparing" />
          )}
        </li>
      ))}
    </ul>
  );
}
