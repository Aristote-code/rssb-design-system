import { Input } from "@/registry/ui/input";

export function CompanyName() {
  return <Input label="Company name" hint="As registered with RDB" required name="companyName" autoComplete="organization" />;
}
