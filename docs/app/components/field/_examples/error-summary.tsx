"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/registry/ui/error-summary";
import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

type Name = "nationalId" | "phone" | "email" | "bankName" | "accountNumber";
type Values = Record<Name, string>;
/* bank is the Fieldset's one message; parts says which of its inputs are wrong. */
type Errors = { nationalId?: string; phone?: string; email?: string; bank?: string; bankParts: Name[] };

function check(v: Values): Errors {
  const id = v.nationalId.replace(/\s/g, "");
  const phone = v.phone.replace(/[\s\-()]/g, "");
  const bankParts = (["bankName", "accountNumber"] as Name[]).filter((n) => !v[n].trim());
  return {
    nationalId: !id ? "Enter your national ID number" : !/^\d{16}$/.test(id) ? "Enter all 16 digits of your national ID" : undefined,
    phone: !phone ? "Enter a phone number" : !/^(\+\d{8,15}|0\d{9})$/.test(phone) ? "Enter a phone number, like 0788 123 456 or +250 788 123 456" : undefined,
    email: v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim()) ? "Enter an email address with an @, like name@example.com" : undefined,
    bank:
      bankParts.length === 2
        ? "Enter the name of your bank and your account number"
        : bankParts[0] === "bankName"
          ? "Enter the name of your bank"
          : bankParts[0] === "accountNumber"
            ? "Enter your account number"
            : undefined,
    bankParts,
  };
}

/* The state after a first submit, so the page opens on it. */
const submitted: Values = { nationalId: "1198580123456", phone: "", email: "uwase.gmail.com", bankName: "Bank of Kigali", accountNumber: "" };

export function RegistrationWithErrorSummary() {
  const base = React.useId();
  const id = (name: Name) => `${base}-${name}`;
  const [values, setValues] = React.useState<Values>(submitted);
  const [errors, setErrors] = React.useState<Errors>(() => check(submitted));
  const [saved, setSaved] = React.useState(false);
  const summary = useErrorSummary();

  // In the order of the fields; the bank account's one error links to its first input in error.
  const list: ErrorSummaryError[] = [];
  if (errors.nationalId) list.push({ message: errors.nationalId, target: id("nationalId") });
  if (errors.phone) list.push({ message: errors.phone, target: id("phone") });
  if (errors.email) list.push({ message: errors.email, target: id("email") });
  if (errors.bank) list.push({ message: errors.bank, target: id(errors.bankParts[0]) });

  const change = (name: Name) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    setSaved(false);
    // Once a field shows an error, check it on every change and clear the error as soon as it is right.
    const fresh = check(next);
    setErrors((e) => ({
      ...e,
      nationalId: e.nationalId && fresh.nationalId,
      phone: e.phone && fresh.phone,
      email: e.email && fresh.email,
      bank: e.bank && fresh.bank,
      bankParts: e.bank ? fresh.bankParts : e.bankParts,
    }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = check(values);
    setErrors(next);
    const failed = Boolean(next.nationalId || next.phone || next.email || next.bank);
    setSaved(!failed);
    // More than three fields: focus the error summary.
    if (failed) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />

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
      <Input
        id={id("phone")}
        label="Phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        error={errors.phone}
        required
        type="tel"
        name="phone"
        autoComplete="tel"
        value={values.phone}
        onChange={change("phone")}
      />
      <Input
        id={id("email")}
        label="Email address"
        error={errors.email}
        type="email"
        name="email"
        autoComplete="email"
        value={values.email}
        onChange={change("email")}
      />
      <Fieldset legend="Bank account for your pension" hint="The account must be in your name" required error={errors.bank}>
        <div className="grid gap-24 sm:grid-cols-2">
          <Input
            id={id("bankName")}
            label="Bank name"
            name="bankName"
            autoComplete="off"
            value={values.bankName}
            onChange={change("bankName")}
            invalid={errors.bankParts.includes("bankName")}
          />
          <Input
            id={id("accountNumber")}
            label="Account number"
            name="accountNumber"
            inputMode="numeric"
            spellCheck={false}
            autoComplete="off"
            value={values.accountNumber}
            onChange={change("accountNumber")}
            invalid={errors.bankParts.includes("accountNumber")}
          />
        </div>
      </Fieldset>

      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Register</Button>
        <p role="status" className="text-content-regular text-success">
          {saved ? "You are registered." : ""}
        </p>
      </div>
    </form>
  );
}
