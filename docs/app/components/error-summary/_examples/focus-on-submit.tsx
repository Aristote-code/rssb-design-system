"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary } from "@/registry/ui/error-summary";
import { useFieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

type Name = "contactName" | "role" | "phone" | "email";
type Errors = Partial<Record<Name, string>>;

const ORDER: Name[] = ["contactName", "role", "phone", "email"];
const MESSAGES: Record<Name, string> = {
  contactName: "Enter the name of the person we should contact",
  role: "Enter their role, for example HR officer",
  phone: "Enter their phone number, like 0788 123 456",
  email: "Enter their work email address, like name@company.rw",
};

/* While the summary shows, the page title starts with the translated "Error:" (errorPrefix). */
function useErrorPageTitle(hasErrors: boolean) {
  const { errorPrefix } = useFieldText();
  React.useEffect(() => {
    if (!hasErrors) return;
    const title = document.title;
    document.title = `${errorPrefix} ${title}`;
    return () => {
      document.title = title;
    };
  }, [hasErrors, errorPrefix]);
}

export function EmployerContactPerson() {
  const base = React.useId();
  const id = (name: Name) => `${base}-${name}`;
  const summary = useErrorSummary();
  const [errors, setErrors] = React.useState<Errors>({});
  const [saved, setSaved] = React.useState(false);

  const list = ORDER.filter((n) => errors[n]).map((n) => ({ target: id(n), message: errors[n] }));
  useErrorPageTitle(list.length > 0);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: Errors = {};
    for (const n of ORDER) if (!String(data.get(n) ?? "").trim()) next[n] = MESSAGES[n];
    setErrors(next);
    const failed = Object.keys(next).length > 0;
    setSaved(!failed);
    // Draws the summary, then moves focus to it.
    if (failed) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />
      <Input id={id("contactName")} label="Contact person" error={errors.contactName} required name="contactName" autoComplete="name" />
      <Input id={id("role")} label="Their role" error={errors.role} required name="role" autoComplete="organization-title" />
      <Input id={id("phone")} label="Their phone number" error={errors.phone} required type="tel" name="phone" autoComplete="tel" />
      <Input id={id("email")} label="Their work email address" error={errors.email} required type="email" name="email" autoComplete="email" />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Save contact person</Button>
        <p role="status" className="text-content-regular text-success">
          {saved ? "The contact person is saved." : ""}
        </p>
      </div>
    </form>
  );
}
