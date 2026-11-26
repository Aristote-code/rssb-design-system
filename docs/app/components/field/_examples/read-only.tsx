import { Input } from "@/registry/ui/input";

export function MemberId() {
  return <Input label="Member ID" hint="Contact RSSB if your member ID is wrong" readOnly name="memberId" defaultValue="40021734" />;
}
