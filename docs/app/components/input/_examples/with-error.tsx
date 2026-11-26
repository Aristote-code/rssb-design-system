import { Input } from "@/registry/ui/input";

export function NationalId() {
  return (
    <Input
      label="National ID number"
      hint="The 16 digits on your national ID"
      error="Enter all 16 digits of your national ID"
      required
      name="nationalId"
      inputMode="numeric"
      spellCheck={false}
      defaultValue="11985801234567"
    />
  );
}
