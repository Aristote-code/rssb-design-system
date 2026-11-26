"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

type Name = "email" | "current" | "next" | "confirm";
type Values = Record<Name, string>;
type Errors = Partial<Record<Name, string>>;

const ORDER: Name[] = ["email", "current", "next", "confirm"];

function check(v: Values): Errors {
  return {
    email: !v.email.trim() ? "Enter the email address you sign in with" : !/^\S+@\S+\.\S+$/.test(v.email.trim()) ? "Enter an email address with an @, like name@example.com" : undefined,
    current: !v.current ? "Enter your current password" : undefined,
    next: !v.next
      ? "Enter a new password"
      : v.next.length < 8
        ? "New password must be 8 characters or more"
        : v.next === v.current
          ? "New password must be different from your current password"
          : undefined,
    confirm: !v.confirm ? "Enter the new password again" : v.confirm !== v.next ? "The passwords do not match. Enter the new password again" : undefined,
  };
}

const submitted: Values = { email: "mukamana.claudine@example.rw", current: "", next: "kigali1", confirm: "kigali1" };

export function SignInDetails() {
  const base = React.useId();
  const id = (name: Name) => `${base}-${name}`;
  const summary = useErrorSummary();
  const [values, setValues] = React.useState<Values>(submitted);
  const [errors, setErrors] = React.useState<Errors>(() => check(submitted));
  const [saved, setSaved] = React.useState(false);

  const list: ErrorSummaryError[] = ORDER.filter((n) => errors[n]).map((n) => ({ target: id(n), message: errors[n] }));

  const change = (name: Name) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    setSaved(false);
    const fresh = check(next);
    setErrors((e) => Object.fromEntries(ORDER.map((n) => [n, e[n] && fresh[n]])));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = check(values);
    setErrors(next);
    const failed = ORDER.some((n) => next[n]);
    setSaved(!failed);
    if (failed) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />
      <Input id={id("email")} label="Email address you sign in with" error={errors.email} required type="email" name="email" autoComplete="username" value={values.email} onChange={change("email")} />
      <Input id={id("current")} label="Current password" error={errors.current} required type="password" name="currentPassword" autoComplete="current-password" value={values.current} onChange={change("current")} />
      <Input id={id("next")} label="New password" hint="8 characters or more. A few words you will remember is a good password" error={errors.next} required type="password" name="newPassword" autoComplete="new-password" value={values.next} onChange={change("next")} />
      <Input id={id("confirm")} label="New password again" error={errors.confirm} required type="password" name="confirmPassword" autoComplete="new-password" value={values.confirm} onChange={change("confirm")} />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Change password</Button>
        <p role="status" className="text-content-regular text-success">
          {saved ? "Your password is changed. Use it the next time you sign in." : ""}
        </p>
      </div>
    </form>
  );
}
