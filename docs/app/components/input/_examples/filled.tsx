import { Input } from "@/registry/ui/input";

export function FullName() {
  return <Input label="Full name" required name="fullName" autoComplete="name" spellCheck={false} defaultValue="Marie Claire Uwase" />;
}
