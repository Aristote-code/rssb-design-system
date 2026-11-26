import { Input } from "@/registry/ui/input";

export function MemberIdLarge() {
  return <Input size="lg" label="Member ID" hint="8 digits" required name="memberId" inputMode="numeric" spellCheck={false} defaultValue="40021734" />;
}
