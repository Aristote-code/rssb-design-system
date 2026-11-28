"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength } from "@/registry/ui/password-strength";

export function FairPassword() {
  const [password, setPassword] = React.useState("Umwana2026");
  return (
    <div className="flex flex-col gap-8">
      <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="fair-rules" />
      <PasswordStrength id="fair-rules" value={password} />
    </div>
  );
}
