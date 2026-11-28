"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength } from "@/registry/ui/password-strength";

export function BasicStrength() {
  const [password, setPassword] = React.useState("");
  return (
    <div className="flex flex-col gap-8">
      <Input label="Password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="basic-rules" />
      <PasswordStrength id="basic-rules" value={password} />
    </div>
  );
}
