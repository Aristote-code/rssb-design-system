"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength } from "@/registry/ui/password-strength";

export function WeakPassword() {
  const [password, setPassword] = React.useState("umwana");
  return (
    <div className="flex flex-col gap-8">
      <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="weak-rules" />
      <PasswordStrength id="weak-rules" value={password} />
    </div>
  );
}
