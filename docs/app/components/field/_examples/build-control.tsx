import { Field } from "@/registry/ui/field";
import { TextControl } from "./text-control";

export function MemberId() {
  return (
    <Field label="Member ID" hint="8 digits, on your RSSB membership card" required>
      <TextControl name="memberId" inputMode="numeric" spellCheck={false} />
    </Field>
  );
}
