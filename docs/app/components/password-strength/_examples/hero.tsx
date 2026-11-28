"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength } from "@/registry/ui/password-strength";

export function NewPassword() {
  const [password, setPassword] = React.useState("");
  return (
    <div className="flex flex-col gap-8">
      <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="new-password-rules" />
      <PasswordStrength id="new-password-rules" value={password} />
    </div>
  );
}
