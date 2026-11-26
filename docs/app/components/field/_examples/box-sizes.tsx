import { Field } from "@/registry/ui/field";
import { TextControl } from "./text-control";

/* sm 36, md 40 (default), lg 48: the Button heights. md for forms, lg for mobile forms,
   sm only in pointer-first desktop tables and toolbars. */
export function BoxSizes() {
  return (
    <div className="grid gap-24">
      <Field label="Member ID" required>
        <TextControl size="sm" name="memberId" inputMode="numeric" defaultValue="40021734" />
      </Field>
      <Field label="Employer TIN" required>
        <TextControl size="md" name="employerTin" inputMode="numeric" defaultValue="102345678" />
      </Field>
      <Field label="National ID number" required>
        <TextControl size="lg" name="nationalId" inputMode="numeric" defaultValue="1198580123456789" />
      </Field>
    </div>
  );
}
