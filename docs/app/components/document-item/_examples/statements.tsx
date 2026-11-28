import { DocumentItem } from "@/registry/ui/document-item";

const statements = [
  { name: "contribution-statement-2025.pdf", fileSize: "PDF, 310 KB", date: "15 Jan 2026" },
  { name: "contribution-statement-2024.pdf", fileSize: "PDF, 298 KB", date: "14 Jan 2025" },
  { name: "contribution-statement-2023.pdf", fileSize: "PDF, 305 KB", date: "16 Jan 2024" },
];

export function ContributionStatements() {
  return (
    <section aria-labelledby="statements-title" className="grid gap-12">
      <h3 id="statements-title" className="text-content-bold text-primary">
        Contribution statements
      </h3>
      <ul role="list" className="m-0 grid list-none gap-8 p-0">
        {statements.map((s) => (
          <li key={s.name}>
            <DocumentItem {...s} downloadHref={`/files/${s.name}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}
