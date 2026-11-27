import { Badge } from "@/registry/ui/badge";

export function EmployerProfile() {
  return (
    <section aria-labelledby="employer-name" className="grid w-full gap-12 rounded-lg border border-default bg-surface p-24">
      <div className="flex flex-wrap items-center gap-12">
        <h4 id="employer-name" className="text-feature-bold text-primary">
          Inyange Industries Ltd
        </h4>
        <Badge size="md" variant="success">
          Active
        </Badge>
      </div>
      <p className="text-caption-regular text-secondary">Employer number 1023456 · TIN 102345678</p>
      <ul aria-label="Categories" className="flex flex-wrap gap-8">
        <li>
          <Badge>Private sector</Badge>
        </li>
        <li>
          <Badge>Food processing</Badge>
        </li>
        <li>
          <Badge>Medical scheme</Badge>
        </li>
      </ul>
    </section>
  );
}
