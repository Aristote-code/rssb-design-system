"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

type Errors = { memberId?: string; password?: string };

/* The one form that hides "(required)": both fields are obviously needed. */
export function SignIn() {
  const [errors, setErrors] = React.useState<Errors>({});
  const [status, setStatus] = React.useState("");
  const memberId = React.useRef<HTMLInputElement>(null);
  const password = React.useRef<HTMLInputElement>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Errors = {
      memberId: String(data.get("memberId")).trim() ? undefined : "Enter your member ID",
      password: String(data.get("password")) ? undefined : "Enter your password",
    };
    setErrors(next);
    setStatus(next.memberId || next.password ? "" : "Signing you in");
    if (next.memberId) memberId.current?.focus();
    else if (next.password) password.current?.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <Input
        ref={memberId}
        label="Member ID"
        hideNecessity
        name="memberId"
        inputMode="numeric"
        autoComplete="username"
        spellCheck={false}
        error={errors.memberId}
        onChange={() => errors.memberId && setErrors((e) => ({ ...e, memberId: undefined }))}
      />
      <Input
        ref={password}
        label="Password"
        hideNecessity
        type="password"
        name="password"
        autoComplete="current-password"
        error={errors.password}
        onChange={() => errors.password && setErrors((e) => ({ ...e, password: undefined }))}
      />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Sign in</Button>
        <p role="status" className="text-content-regular text-secondary">
          {status}
        </p>
      </div>
    </form>
  );
}
