"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/registry/ui/error-summary";
import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

type Name = "memberId" | "day" | "month" | "year" | "employerTin" | "momo";
type Values = Record<Name, string>;
type Errors = { memberId?: string; birth?: string; birthParts: Name[]; employerTin?: string; momo?: string };

function check(v: Values): Errors {
  const parts = (["day", "month", "year"] as Name[]).filter((n) => !v[n].trim());
  const words: Record<string, string> = { day: "day", month: "month", year: "year" };
  const [d, m, y] = [Number(v.day), Number(v.month), Number(v.year)];
  const date = new Date(y, m - 1, d);
  const real = parts.length === 0 && /^\d{4}$/.test(v.year.trim()) && date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
  const momo = v.momo.replace(/[\s\-()]/g, "");
  return {
    memberId: !v.memberId.trim() ? "Enter your member ID" : !/^\d{8}$/.test(v.memberId.replace(/\s/g, "")) ? "Enter your member ID as it appears on your card: 8 digits" : undefined,
    birth:
      parts.length === 3
        ? "Enter the date your baby was born"
        : parts.length
          ? `Date your baby was born must include a ${parts.map((p) => words[p]).join(" and ")}`
          : !real
            ? "Date your baby was born must be a real date"
            : date > new Date()
              ? "Date your baby was born must be today or in the past"
              : undefined,
    birthParts: parts.length ? parts : real && date <= new Date() ? [] : ["day", "month", "year"],
    employerTin: !/^\d{9}$/.test(v.employerTin.replace(/\s/g, "")) ? "Enter your employer's TIN: 9 digits, on your payslip" : undefined,
    momo: !momo ? "Enter the mobile money number to pay the benefit to" : !/^07\d{8}$/.test(momo) ? "Enter a mobile money number in Rwanda, like 0788 123 456" : undefined,
  };
}

const submitted: Values = { memberId: "1043 5521", day: "31", month: "9", year: "2026", employerTin: "", momo: "0788 123 456" };

export function MaternityLeaveClaim() {
  const base = React.useId();
  const id = (name: Name) => `${base}-${name}`;
  const summary = useErrorSummary();
  const [values, setValues] = React.useState<Values>(submitted);
  const [errors, setErrors] = React.useState<Errors>(() => check(submitted));
  const [sent, setSent] = React.useState(false);

  const list: ErrorSummaryError[] = [];
  if (errors.memberId) list.push({ target: id("memberId"), message: errors.memberId });
  if (errors.birth) list.push({ target: id(errors.birthParts[0] ?? "day"), message: errors.birth });
  if (errors.employerTin) list.push({ target: id("employerTin"), message: errors.employerTin });
  if (errors.momo) list.push({ target: id("momo"), message: errors.momo });

  const change = (name: Name) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    setSent(false);
    const fresh = check(next);
    setErrors((e) => ({
      memberId: e.memberId && fresh.memberId,
      birth: e.birth && fresh.birth,
      birthParts: e.birth ? fresh.birthParts : e.birthParts,
      employerTin: e.employerTin && fresh.employerTin,
      momo: e.momo && fresh.momo,
    }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = check(values);
    setErrors(next);
    const failed = Boolean(next.memberId || next.birth || next.employerTin || next.momo);
    setSent(!failed);
    if (failed) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />
      <Input
        id={id("memberId")}
        label="Member ID"
        hint="8 digits, on your RSSB membership card"
        error={errors.memberId}
        required
        name="memberId"
        inputMode="numeric"
        spellCheck={false}
        value={values.memberId}
        onChange={change("memberId")}
      />
      <Fieldset legend="Date your baby was born" hint="For example, 27 3 2026" required error={errors.birth}>
        <div className="grid grid-cols-3 gap-16">
          <Input id={id("day")} label="Day" name="birthDay" inputMode="numeric" value={values.day} onChange={change("day")} invalid={errors.birthParts.includes("day")} />
          <Input id={id("month")} label="Month" name="birthMonth" inputMode="numeric" value={values.month} onChange={change("month")} invalid={errors.birthParts.includes("month")} />
          <Input id={id("year")} label="Year" name="birthYear" inputMode="numeric" value={values.year} onChange={change("year")} invalid={errors.birthParts.includes("year")} />
        </div>
      </Fieldset>
      <Input
        id={id("employerTin")}
        label="Employer TIN"
        hint="9 digits, on your payslip"
        error={errors.employerTin}
        required
        name="employerTin"
        inputMode="numeric"
        spellCheck={false}
        value={values.employerTin}
        onChange={change("employerTin")}
      />
      <Input
        id={id("momo")}
        label="Mobile money number for the payment"
        hint="The benefit is paid to this MTN or Airtel number"
        error={errors.momo}
        required
        type="tel"
        name="momoNumber"
        autoComplete="tel"
        value={values.momo}
        onChange={change("momo")}
      />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Submit claim</Button>
        <p role="status" className="text-content-regular text-success">
          {sent ? "Your claim is submitted. We will send you an SMS when it is decided." : ""}
        </p>
      </div>
    </form>
  );
}
