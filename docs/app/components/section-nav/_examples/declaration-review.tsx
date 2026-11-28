import { SectionNav } from "@/registry/ui/section-nav";

export function EmployerDeclarationReview() {
  return (
    <div className="flex w-full flex-col gap-16 rounded-lg border border-solid border-default bg-surface p-16">
      <div className="flex flex-col gap-4">
        <h3 className="m-0 text-content-bold text-primary">October 2026 declaration</h3>
        <p className="m-0 text-caption-regular text-secondary">Umucyo Builders Ltd · 48 employees · RWF 4,812,600</p>
      </div>
      <SectionNav
        layout="horizontal"
        label="Declaration sections"
        current="dr-issues"
        items={[
          { id: "dr-summary", label: "Summary" },
          { id: "dr-employees", label: "Employees", count: 48 },
          { id: "dr-issues", label: "Issues to fix", count: 3, countTone: "error" },
          { id: "dr-payment", label: "Payment" },
        ]}
      />
    </div>
  );
}
