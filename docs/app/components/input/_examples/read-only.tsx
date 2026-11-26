import { Input } from "@/registry/ui/input";

export function MemberId() {
  return <Input label="Member ID" hint="Your member ID cannot be changed here. Contact RSSB if it is wrong." readOnly name="memberId" defaultValue="40021734" />;
}
