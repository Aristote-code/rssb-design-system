"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength, type PasswordRule } from "@/registry/ui/password-strength";

export function PinRules() {
  const [pin, setPin] = React.useState("");
  const rules: PasswordRule[] = [
    { id: "digits", label: "Exactly 5 digits", test: (v) => /^\d{5}$/.test(v) },
    { id: "repeat", label: "Not the same digit 5 times", test: (v) => v.length > 0 && !/^(\d)\1+$/.test(v) },
  ];
  return (
    <div className="flex flex-col gap-8">
      <Input label="New PIN" type="password" inputMode="numeric" autoComplete="new-password" maxLength={5} required value={pin} onChange={(e) => setPin(e.target.value)} aria-describedby="pin-rules" />
      <PasswordStrength id="pin-rules" value={pin} rules={rules} hideMeter text={{ title: "Your PIN must have:" }} />
    </div>
  );
}
