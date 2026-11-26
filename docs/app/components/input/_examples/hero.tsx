import { Input } from "@/registry/ui/input";

export function MemberIdField() {
  return <Input label="Member ID" hint="8 digits, on your RSSB membership card" required name="memberId" inputMode="numeric" spellCheck={false} />;
}
