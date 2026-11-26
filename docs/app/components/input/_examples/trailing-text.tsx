import { Input } from "@/registry/ui/input";

export function ContributionRate() {
  return (
    <Input
      label="Voluntary contribution rate in %"
      hint="A share of your gross salary, for example 2.5"
      required
      name="contributionRate"
      inputMode="decimal"
      trailingText="%"
      defaultValue="2.5"
    />
  );
}
