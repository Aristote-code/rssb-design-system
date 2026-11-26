import { Input } from "@/registry/ui/input";

export function MemberIdMedium() {
  return <Input label="Member ID" hint="8 digits" required name="memberId" inputMode="numeric" spellCheck={false} defaultValue="40021734" />;
}
