import { ProgressCircle } from "@/registry/ui/progress-circle";

const cases = [
  { id: "OH260600011", member: "Niyonzima Jean Bosco", reviewed: 7, total: 9 },
  { id: "OH260600009", member: "Uwimana Aline", reviewed: 2, total: 6 },
  { id: "OH260600006", member: "Habimana Eric", reviewed: 5, total: 5 },
];

export function ReviewQueue() {
  return (
    <ul aria-label="Cases assigned to you" className="m-0 flex list-none flex-col p-0">
      {cases.map((c) => (
        <li key={c.id} className="flex items-center justify-between gap-16 border-0 border-b border-solid border-default py-12">
          <div className="flex min-w-0 flex-col">
            <span className="text-caption-bold text-primary">{c.member}</span>
            <span className="text-caption-regular text-secondary">Case ID {c.id}</span>
          </div>
          <ProgressCircle size="sm" value={c.reviewed} max={c.total} valueText={`${c.reviewed}/${c.total}`} label={`Documents reviewed for ${c.member}`} hideLabel />
        </li>
      ))}
    </ul>
  );
}
