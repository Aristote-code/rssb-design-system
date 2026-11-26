"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

type Name = "memberId" | "phone";
type Values = Record<Name, string>;
type Errors = Partial<Record<Name, string>>;

/* The checks a service would run. A member ID is 8 digits; a phone number is a Rwandan number
   (0788 123 456, +250 788 123 456) or any number that starts with + and a country code. Spaces,
   dashes and brackets are allowed: the service normalises, the field never reformats. */
function problem(name: Name, value: string): string | undefined {
  const v = value.trim();
  if (name === "memberId") {
    if (!v) return "Enter your member ID";
    if (!/^\d{8}$/.test(v)) return "Enter your member ID as it appears on your card: 8 digits";
    return undefined;
  }
  const digits = v.replace(/[\s\-()]/g, "");
  if (!v) return "Enter a phone number";
  if (!/^(\+\d{8,15}|0\d{9})$/.test(digits)) return "Enter a phone number, like 0788 123 456 or +250 788 123 456";
  return undefined;
}

/* On submit, check everything and move focus to the first field in error (a short form; longer
   forms focus an error summary). On leaving a field that has a value, check its format only. Once
   a field shows an error, check it on every change and clear it as soon as the value is right. */
export function ContactDetailsForm() {
  const [values, setValues] = React.useState<Values>({ memberId: "", phone: "" });
  const [errors, setErrors] = React.useState<Errors>({});
  const [saved, setSaved] = React.useState("");
  const memberId = React.useRef<HTMLInputElement>(null);
  const phone = React.useRef<HTMLInputElement>(null);
  const refs = { memberId, phone };

  const change = (name: Name) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    setSaved("");
    if (errors[name]) setErrors((e) => ({ ...e, [name]: problem(name, value) }));
  };
  const blur = (name: Name) => () => {
    if (values[name].trim()) setErrors((e) => ({ ...e, [name]: problem(name, values[name]) }));
  };
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = { memberId: problem("memberId", values.memberId), phone: problem("phone", values.phone) };
    setErrors(next);
    const first = (["memberId", "phone"] as Name[]).find((n) => next[n]);
    if (first) {
      setSaved("");
      refs[first].current?.focus();
      return;
    }
    setSaved("Your contact details are saved.");
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <div className="grid gap-24 sm:grid-cols-2">
        <Input
          ref={memberId}
          label="Member ID"
          hint="8 digits, on your RSSB membership card"
          required
          name="memberId"
          inputMode="numeric"
          spellCheck={false}
          value={values.memberId}
          onChange={change("memberId")}
          onBlur={blur("memberId")}
          error={errors.memberId}
        />
        <Input
          ref={phone}
          label="Phone number"
          hint="For a number outside Rwanda, start with + and the country code"
          required
          type="tel"
          name="phone"
          autoComplete="tel"
          value={values.phone}
          onChange={change("phone")}
          onBlur={blur("phone")}
          error={errors.phone}
        />
      </div>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Save details</Button>
        <p role="status" className="text-content-regular text-success">
          {saved}
        </p>
      </div>
    </form>
  );
}
