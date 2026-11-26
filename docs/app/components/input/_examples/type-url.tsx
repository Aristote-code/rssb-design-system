import { Input } from "@/registry/ui/input";

export function CompanyWebsite() {
  return <Input label="Company website" hint="The full address, starting with https://" type="url" name="website" autoComplete="url" spellCheck={false} />;
}
