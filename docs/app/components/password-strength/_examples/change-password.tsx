"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength } from "@/registry/ui/password-strength";

export function ChangePassword() {
  const [next, setNext] = React.useState("");
  return (
    <div className="flex flex-col gap-16">
      <Input label="Current password" type="password" autoComplete="current-password" required />
      <div className="flex flex-col gap-8">
        <Input label="New password" type="password" autoComplete="new-password" required value={next} onChange={(e) => setNext(e.target.value)} aria-describedby="change-password-rules" />
        <PasswordStrength id="change-password-rules" value={next} />
      </div>
    </div>
  );
}
