import { Input } from "@/registry/ui/input";

/* The icon is 16 at sm and 20 at md and lg, 8 from the value. */
export function EmployerNameSizes() {
  return (
    <div className="grid gap-24">
      <Input size="sm" label="Employer name" required name="employerName" autoComplete="organization" leadingIcon="buildings" defaultValue="Inyange Industries Ltd" />
      <Input label="Employer name" required name="employerName" autoComplete="organization" leadingIcon="buildings" defaultValue="Inyange Industries Ltd" />
      <Input size="lg" label="Employer name" required name="employerName" autoComplete="organization" leadingIcon="buildings" defaultValue="Inyange Industries Ltd" />
    </div>
  );
}
