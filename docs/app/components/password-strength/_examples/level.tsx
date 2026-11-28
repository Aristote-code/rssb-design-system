"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength } from "@/registry/ui/password-strength";

export function ServerLevel() {
  const [password, setPassword] = React.useState("Kigali2026!");
  // From the product's strength check: a common word with a year scores lower than the rules count.
  const level = password ? (password.toLowerCase().startsWith("kigali") ? "fair" : "strong") : null;
  return (
    <div className="flex flex-col gap-8">
      <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="level-rules" />
      <PasswordStrength id="level-rules" value={password} level={level} />
    </div>
  );
}
