"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/registry/ui/error-summary";
import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

type Name = "firstName" | "lastName" | "nationalId" | "dobDay" | "dobMonth" | "dobYear" | "phone";
type Values = Record<Name, string>;
type Errors = { firstName?: string; lastName?: string; nationalId?: string; dob?: string; dobParts: Name[]; phone?: string };

function check(v: Values): Errors {
  const id = v.nationalId.replace(/\s/g, "");
  const phone = v.phone.replace(/[\s\-()]/g, "");
  const dobParts = (["dobDay", "dobMonth", "dobYear"] as Name[]).filter((n) => !v[n].trim());
  const words: Record<string, string> = { dobDay: "day", dobMonth: "month", dobYear: "year" };
  return {
    firstName: !v.firstName.trim() ? "Enter your first name" : undefined,
    lastName: !v.lastName.trim() ? "Enter your last name" : undefined,
    nationalId: !id ? "Enter your national ID number" : !/^\d{16}$/.test(id) ? "Enter all 16 digits of your national ID" : undefined,
    dob:
      dobParts.length === 3
        ? "Enter your date of birth"
        : dobParts.length
          ? `Date of birth must include a ${dobParts.map((p) => words[p]).join(" and ")}`
          : undefined,
    dobParts,
    phone: !phone ? "Enter a phone number" : !/^(\+\d{8,15}|0\d{9})$/.test(phone) ? "Enter a phone number, like 0788 123 456 or +250 788 123 456" : undefined,
  };
}

/* The form after a first Register with mistakes, so the page opens on it. */
const submitted: Values = { firstName: "Eric", lastName: "", nationalId: "1199080045671", dobDay: "14", dobMonth: "", dobYear: "1990", phone: "0788 456 120" };

export function MemberRegistration() {
  const base = React.useId();
  const id = (name: Name) => `${base}-${name}`;
  const summary = useErrorSummary();
  const [values, setValues] = React.useState<Values>(submitted);
  const [errors, setErrors] = React.useState<Errors>(() => check(submitted));
  const [done, setDone] = React.useState(false);

  // Page order. The date's one error links to its first part in error.
  const list: ErrorSummaryError[] = [];
  if (errors.firstName) list.push({ target: id("firstName"), message: errors.firstName });
  if (errors.lastName) list.push({ target: id("lastName"), message: errors.lastName });
  if (errors.nationalId) list.push({ target: id("nationalId"), message: errors.nationalId });
  if (errors.dob) list.push({ target: id(errors.dobParts[0]), message: errors.dob });
  if (errors.phone) list.push({ target: id("phone"), message: errors.phone });

  const change = (name: Name) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    setDone(false);
    const fresh = check(next);
    setErrors((e) => ({
      firstName: e.firstName && fresh.firstName,
      lastName: e.lastName && fresh.lastName,
      nationalId: e.nationalId && fresh.nationalId,
      dob: e.dob && fresh.dob,
      dobParts: e.dob ? fresh.dobParts : e.dobParts,
      phone: e.phone && fresh.phone,
    }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = check(values);
    setErrors(next);
    const failed = Boolean(next.firstName || next.lastName || next.nationalId || next.dob || next.phone);
    setDone(!failed);
    if (failed) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />
      <div className="grid gap-24 sm:grid-cols-2">
        <Input id={id("firstName")} label="First name" error={errors.firstName} required name="firstName" autoComplete="given-name" value={values.firstName} onChange={change("firstName")} />
        <Input id={id("lastName")} label="Last name" error={errors.lastName} required name="lastName" autoComplete="family-name" value={values.lastName} onChange={change("lastName")} />
      </div>
      <Input
        id={id("nationalId")}
        label="National ID number"
        hint="The 16 digits on your national ID"
        error={errors.nationalId}
        required
        name="nationalId"
        inputMode="numeric"
        spellCheck={false}
        value={values.nationalId}
        onChange={change("nationalId")}
      />
      <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required error={errors.dob}>
        <div className="grid grid-cols-3 gap-16">
          <Input id={id("dobDay")} label="Day" name="dobDay" inputMode="numeric" autoComplete="bday-day" value={values.dobDay} onChange={change("dobDay")} invalid={errors.dobParts.includes("dobDay")} />
          <Input id={id("dobMonth")} label="Month" name="dobMonth" inputMode="numeric" autoComplete="bday-month" value={values.dobMonth} onChange={change("dobMonth")} invalid={errors.dobParts.includes("dobMonth")} />
          <Input id={id("dobYear")} label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" value={values.dobYear} onChange={change("dobYear")} invalid={errors.dobParts.includes("dobYear")} />
        </div>
      </Fieldset>
      <Input id={id("phone")} label="Phone number" hint="For a number outside Rwanda, start with + and the country code" error={errors.phone} required type="tel" name="phone" autoComplete="tel" value={values.phone} onChange={change("phone")} />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Register</Button>
        <p role="status" className="text-content-regular text-success">
          {done ? "You are registered. Your member ID is on its way by SMS." : ""}
        </p>
      </div>
    </form>
  );
}
