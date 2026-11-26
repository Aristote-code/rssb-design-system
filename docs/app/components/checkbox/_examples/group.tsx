import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function IncomeSources() {
  return (
    <CheckboxGroup legend="Where does your income come from?" hint="Select all that apply" name="incomeSources">
      <Checkbox value="employer" label="Salary from an employer" />
      <Checkbox value="self" label="My own business" description="Including farming and trading" />
      <Checkbox value="pension" label="A pension from another fund" />
    </CheckboxGroup>
  );
}
