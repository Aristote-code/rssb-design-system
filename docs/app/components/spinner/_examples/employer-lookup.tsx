import { Input } from "@/registry/ui/input";
import { Spinner } from "@/registry/ui/spinner";

export function FindEmployer() {
  return (
    <div className="grid gap-8">
      <Input label="Employer TIN" hint="9 digits, on the RDB certificate" required name="tin" inputMode="numeric" spellCheck={false} defaultValue="102345678" />
      <Spinner size={16} label="Finding the employer" />
    </div>
  );
}
