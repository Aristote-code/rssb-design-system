import { Input } from "@/registry/ui/input";

export function NameAndEmail() {
  return (
    <div className="grid gap-24">
      <Input label="Full name" required name="fullName" autoComplete="name" spellCheck={false} />
      <Input label="Email address" type="email" name="email" autoComplete="email" />
    </div>
  );
}
