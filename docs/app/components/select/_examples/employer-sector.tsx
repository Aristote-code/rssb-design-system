import { Input } from "@/registry/ui/input";
import { Select, SelectItem } from "@/registry/ui/select";
import { SECTORS } from "./sectors";

export function EmployerRegistration() {
  return (
    <div className="grid gap-24">
      <Input label="Employer name" hint="As written on your RDB registration certificate" required name="employerName" autoComplete="organization" />
      <Select
        label="Sector of activity"
        hint="The main activity on your RDB registration certificate"
        required
        placeholder="Select a sector"
        name="sector"
      >
        {SECTORS.map((s) => (
          <SelectItem key={s.value} value={s.value}>
            {s.label}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}
