"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";

type Name = "accountName" | "bankName" | "branch" | "accountNumber" | "confirmNumber";
type Values = Record<Name, string>;
type Errors = Partial<Record<Name, string>>;

const ORDER: Name[] = ["accountName", "bankName", "branch", "accountNumber", "confirmNumber"];
const digits = (s: string) => s.replace(/[\s-]/g, "");

function check(v: Values): Errors {
  return {
    accountName: !v.accountName.trim() ? "Enter the name on the account, as the bank writes it" : undefined,
    bankName: !v.bankName.trim() ? "Enter the name of the bank" : undefined,
    branch: undefined,
    accountNumber: !digits(v.accountNumber)
      ? "Enter the account number"
      : !/^\d{8,20}$/.test(digits(v.accountNumber))
        ? "Account number must be 8 to 20 digits, like 0004 0123 4567"
        : undefined,
    confirmNumber: !digits(v.confirmNumber)
      ? "Enter the account number again"
      : digits(v.confirmNumber) !== digits(v.accountNumber)
        ? "The account numbers do not match. Enter the account number again"
        : undefined,
  };
}

const submitted: Values = { accountName: "Kigali Fresh Foods Ltd", bankName: "", branch: "Remera", accountNumber: "0004 0123 4567", confirmNumber: "0004 0123 4576" };

export function EmployerBankDetails() {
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
    // The two numbers depend on each other: an error on either is checked again on both.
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
      <Input id={id("accountName")} label="Name on the account" hint="The employer's registered name, as on the bank statement" error={errors.accountName} required name="accountName" autoComplete="off" value={values.accountName} onChange={change("accountName")} />
      <div className="grid gap-24 sm:grid-cols-2">
        <Input id={id("bankName")} label="Bank name" error={errors.bankName} required name="bankName" autoComplete="off" value={values.bankName} onChange={change("bankName")} />
        <Input id={id("branch")} label="Branch" name="branch" autoComplete="off" value={values.branch} onChange={change("branch")} />
      </div>
      <Input
        id={id("accountNumber")}
        label="Account number"
        error={errors.accountNumber}
        required
        name="accountNumber"
        inputMode="numeric"
        spellCheck={false}
        autoComplete="off"
        value={values.accountNumber}
        onChange={change("accountNumber")}
      />
      <Input
        id={id("confirmNumber")}
        label="Account number again"
        hint="To check it is typed correctly"
        error={errors.confirmNumber}
        required
        name="confirmAccountNumber"
        inputMode="numeric"
        spellCheck={false}
        autoComplete="off"
        value={values.confirmNumber}
        onChange={change("confirmNumber")}
      />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Save bank details</Button>
        <p role="status" className="text-content-regular text-success">
          {saved ? "The bank details are saved. Refunds go to this account from now on." : ""}
        </p>
      </div>
    </form>
  );
}
