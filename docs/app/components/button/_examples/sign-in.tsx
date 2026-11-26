"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

export default function SignIn() {
  const [nationalId, setNationalId] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [checking, setChecking] = React.useState(false);
  const field = React.useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{16}$/.test(nationalId)) {
      setError("Enter all 16 digits of your national ID");
      field.current?.focus();
      return;
    }
    setError(undefined);
    setChecking(true);
    // Check the ID here. This one waits two seconds.
    window.setTimeout(() => setChecking(false), 2000);
  }

  return (
    <form noValidate onSubmit={submit} className="flex w-full max-w-measure-narrow flex-col gap-24">
      <Input
        ref={field}
        label="National ID"
        hint="16 digits, on the front of your ID card"
        hideNecessity
        name="nationalId"
        inputMode="numeric"
        autoComplete="username"
        spellCheck={false}
        value={nationalId}
        onChange={(event) => setNationalId(event.target.value)}
        error={error}
      />
      <Button type="submit" leadingIcon="personalcard" loading={checking} className="w-full">
        Continue with national ID
      </Button>
    </form>
  );
}
