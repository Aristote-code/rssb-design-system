import { Input } from "@/registry/ui/input";

/* Show / Hide is as tall as the box inside its border at every size: 34, 38 and 46. */
export function PasswordSizes() {
  return (
    <div className="grid gap-24">
      <Input size="sm" label="Password" required type="password" name="password" autoComplete="current-password" defaultValue="Kigali2026" />
      <Input label="Password" required type="password" name="password" autoComplete="current-password" defaultValue="Kigali2026" />
      <Input size="lg" label="Password" required type="password" name="password" autoComplete="current-password" defaultValue="Kigali2026" />
    </div>
  );
}
