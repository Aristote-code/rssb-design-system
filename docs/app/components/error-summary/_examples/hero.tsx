"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

type Name = "phone" | "email" | "district" | "sector";
type Values = Record<Name, string>;
type Errors = Partial<Record<Name, string>>;

const ORDER: Name[] = ["phone", "email", "district", "sector"];

function check(v: Values): Errors {
  const phone = v.phone.replace(/[\s\-()]/g, "");
  return {
    phone: !phone ? "Enter a phone number" : !/^(\+\d{8,15}|0\d{9})$/.test(phone) ? "Enter a phone number, like 0788 123 456 or +250 788 123 456" : undefined,
    email: v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim()) ? "Enter an email address with an @, like name@example.com" : undefined,
    district: !v.district.trim() ? "Enter your district" : undefined,
    sector: !v.sector.trim() ? "Enter your sector" : undefined,
  };
}

/* The form as it is after a first Save with mistakes, so the page opens on it. */
const submitted: Values = { phone: "0788 123", email: "mugisha.gmail.com", district: "Gasabo", sector: "" };

export function ContactDetails() {
  const base = React.useId();
  const id = (name: Name) => `${base}-${name}`;
  const summary = useErrorSummary();
  const [values, setValues] = React.useState<Values>(submitted);
  const [errors, setErrors] = React.useState<Errors>(() => check(submitted));
  const [saved, setSaved] = React.useState(false);

  const list = ORDER.filter((n) => errors[n]).map((n) => ({ target: id(n), message: errors[n] }));

  const change = (name: Name) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    setSaved(false);
    // A field in error is checked on every change; its error goes as soon as the answer is right.
    if (errors[name]) setErrors((e) => ({ ...e, [name]: check(next)[name] }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = check(values);
    setErrors(next);
    const failed = ORDER.some((n) => next[n]);
    setSaved(!failed);
    // More than three fields: show the summary and move focus to it.
    if (failed) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />
      <Input id={id("phone")} label="Phone number" hint="For a number outside Rwanda, start with + and the country code" error={errors.phone} required type="tel" name="phone" autoComplete="tel" value={values.phone} onChange={change("phone")} />
      <Input id={id("email")} label="Email address" error={errors.email} type="email" name="email" autoComplete="email" value={values.email} onChange={change("email")} />
      <Input id={id("district")} label="District" error={errors.district} required name="district" autoComplete="address-level2" value={values.district} onChange={change("district")} />
      <Input id={id("sector")} label="Sector" error={errors.sector} required name="sector" autoComplete="address-level3" value={values.sector} onChange={change("sector")} />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Save contact details</Button>
        <p role="status" className="text-content-regular text-success">
          {saved ? "Your contact details are saved." : ""}
        </p>
      </div>
    </form>
  );
}
