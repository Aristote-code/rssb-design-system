import { Input } from "@/registry/ui/input";

export function EmailAddress() {
  return <Input label="Email address" hint="For example, name@example.com" required type="email" name="email" autoComplete="email" />;
}
