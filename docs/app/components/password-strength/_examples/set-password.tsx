"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { PasswordStrength, passwordLevel } from "@/registry/ui/password-strength";

export function SetPassword() {
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [errors, setErrors] = React.useState<{ password?: string; confirm?: string }>({});
  return (
    <form
      noValidate
      className="flex flex-col gap-16"
      onSubmit={(event) => {
        event.preventDefault();
        setErrors({
          password: passwordLevel(password) === "strong" ? undefined : "Choose a password that meets every rule below",
          confirm: confirm && confirm === password ? undefined : "Enter the same password again",
        });
      }}
    >
      <div className="flex flex-col gap-8">
        <Input label="Password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} aria-describedby="set-password-rules" />
        <PasswordStrength id="set-password-rules" value={password} />
      </div>
      <Input label="Confirm password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}
