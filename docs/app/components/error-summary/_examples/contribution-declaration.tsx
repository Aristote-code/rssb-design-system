"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/registry/ui/error-summary";
import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

type Name = "month" | "year" | "employees" | "gross" | "contribution";
type Values = Record<Name, string>;
type Errors = { period?: string; periodParts: Name[]; employees?: string; gross?: string; contribution?: string };

/* Amounts are whole RWF: digits, with spaces allowed between thousands. */
const rwf = (s: string) => (/^\d[\d ]*$/.test(s.trim()) ? Number(s.replace(/ /g, "")) : NaN);

function check(v: Values): Errors {
  const month = Number(v.month);
  const periodParts = (["month", "year"] as Name[]).filter((n) => !v[n].trim());
  const gross = rwf(v.gross);
  const contribution = rwf(v.contribution);
  return {
    period:
      periodParts.length === 2
        ? "Enter the month and year you are declaring for"
        : periodParts.length
          ? `Declaration period must include a ${periodParts[0]}`
          : !(month >= 1 && month <= 12) || !/^\d{4}$/.test(v.year.trim())
            ? "Declaration period must be a real month, like 10 2026"
            : undefined,
    periodParts: periodParts.length ? periodParts : !(month >= 1 && month <= 12) ? ["month"] : !/^\d{4}$/.test(v.year.trim()) ? ["year"] : [],
    employees: !v.employees.trim() ? "Enter the number of employees you are declaring for" : !/^\d+$/.test(v.employees.trim()) ? "Number of employees must be a whole number, like 24" : undefined,
    gross: !v.gross.trim() ? "Enter the total gross salaries in RWF" : Number.isNaN(gross) ? "Total gross salaries must be a whole number of RWF, like 4 500 000" : undefined,
    contribution: !v.contribution.trim()
      ? "Enter the total contribution in RWF"
      : Number.isNaN(contribution)
        ? "Total contribution must be a whole number of RWF, like 540 000"
        : !Number.isNaN(gross) && contribution > gross
          ? "Total contribution must be less than the total gross salaries"
          : undefined,
  };
}

const submitted: Values = { month: "10", year: "", employees: "24", gross: "4 500 000,75", contribution: "" };

export function ContributionDeclaration() {
  const base = React.useId();
  const id = (name: Name) => `${base}-${name}`;
  const summary = useErrorSummary();
  const [values, setValues] = React.useState<Values>(submitted);
  const [errors, setErrors] = React.useState<Errors>(() => check(submitted));
  const [sent, setSent] = React.useState(false);

  const list: ErrorSummaryError[] = [];
  if (errors.period) list.push({ target: id(errors.periodParts[0] ?? "month"), message: errors.period });
  if (errors.employees) list.push({ target: id("employees"), message: errors.employees });
  if (errors.gross) list.push({ target: id("gross"), message: errors.gross });
  if (errors.contribution) list.push({ target: id("contribution"), message: errors.contribution });

  const change = (name: Name) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    setSent(false);
    const fresh = check(next);
    setErrors((e) => ({
      period: e.period && fresh.period,
      periodParts: e.period ? fresh.periodParts : e.periodParts,
      employees: e.employees && fresh.employees,
      gross: e.gross && fresh.gross,
      contribution: e.contribution && fresh.contribution,
    }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = check(values);
    setErrors(next);
    const failed = Boolean(next.period || next.employees || next.gross || next.contribution);
    setSent(!failed);
    if (failed) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />
      <Fieldset legend="Declaration period" hint="For example, 10 2026" required error={errors.period}>
        <div className="grid grid-cols-2 gap-16 sm:max-w-measure-narrow">
          <Input id={id("month")} label="Month" name="month" inputMode="numeric" value={values.month} onChange={change("month")} invalid={errors.periodParts.includes("month")} />
          <Input id={id("year")} label="Year" name="year" inputMode="numeric" value={values.year} onChange={change("year")} invalid={errors.periodParts.includes("year")} />
        </div>
      </Fieldset>
      <Input id={id("employees")} label="Number of employees" error={errors.employees} required name="employees" inputMode="numeric" value={values.employees} onChange={change("employees")} />
      <Input
        id={id("gross")}
        label="Total gross salaries in RWF"
        hint="Before tax and deductions, for every employee you declare"
        error={errors.gross}
        required
        name="grossSalaries"
        inputMode="numeric"
        trailingText="RWF"
        value={values.gross}
        onChange={change("gross")}
      />
      <Input id={id("contribution")} label="Total contribution in RWF" error={errors.contribution} required name="contribution" inputMode="numeric" trailingText="RWF" value={values.contribution} onChange={change("contribution")} />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Send declaration</Button>
        <p role="status" className="text-content-regular text-success">
          {sent ? "Your declaration is sent. Pay the contribution by the 15th." : ""}
        </p>
      </div>
    </form>
  );
}
