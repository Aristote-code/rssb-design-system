import { Input } from "@/registry/ui/input";

export function NationalId() {
  return <Input label="National ID number" required name="nationalId" inputMode="numeric" spellCheck={false} />;
}
