"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength, type PasswordRule } from "@/registry/ui/password-strength";

export function StaffRules() {
  const [password, setPassword] = React.useState("");
  const email = "a.uwase@rssb.rw";
  const rules: PasswordRule[] = [
    { id: "length", label: "At least 12 characters", test: (v) => v.length >= 12 },
    { id: "mixed", label: "Capital and small letters", test: (v) => /[A-Z]/.test(v) && /[a-z]/.test(v) },
    { id: "number", label: "A number", test: (v) => /\d/.test(v) },
    { id: "email", label: "No part of your email", test: (v) => v.length > 0 && !v.toLowerCase().includes(email.split("@")[0].split(".")[1]) },
  ];
  return (
    <div className="flex flex-col gap-8">
      <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="staff-rules" />
      <PasswordStrength id="staff-rules" value={password} rules={rules} />
    </div>
  );
}
