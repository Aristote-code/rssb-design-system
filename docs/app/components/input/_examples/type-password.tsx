import { Input } from "@/registry/ui/input";

export function NewPassword() {
  return <Input label="Create a password" hint="At least 10 characters" required type="password" name="newPassword" autoComplete="new-password" />;
}
