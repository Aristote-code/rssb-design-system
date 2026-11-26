"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

type Part = "day" | "month" | "year";
type Result = { message?: string; parts: Part[] };

/* One message for the whole date, and the parts it is about. */
function checkDate(given: Record<Part, string>): Result {
  const missing = (["day", "month", "year"] as Part[]).filter((p) => given[p].trim() === "");
  if (missing.length === 3) return { message: "Enter your date of birth", parts: missing };
  if (missing.length) return { message: `Date of birth must include a ${missing.join(" and ")}`, parts: missing };
  const [d, m, y] = [Number(given.day), Number(given.month), Number(given.year)];
  const date = new Date(y, m - 1, d);
  const real = given.year.trim().length === 4 && date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
  if (!real) return { message: "Date of birth must be a real date", parts: ["day", "month", "year"] };
  if (date > new Date()) return { message: "Date of birth must be in the past", parts: ["day", "month", "year"] };
  return { parts: [] };
}

export function DateOfBirthStep() {
  const [result, setResult] = React.useState<Result>({ parts: [] });
  const [saved, setSaved] = React.useState(false);
  const day = React.useRef<HTMLInputElement>(null);
  const month = React.useRef<HTMLInputElement>(null);
  const year = React.useRef<HTMLInputElement>(null);
  const refs = { day, month, year };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = checkDate({ day: String(data.get("dobDay")), month: String(data.get("dobMonth")), year: String(data.get("dobYear")) });
    setResult(next);
    setSaved(!next.message);
    // A short form: focus the first part in error.
    if (next.message) refs[next.parts[0]].current?.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required error={result.message}>
        <div className="grid grid-cols-3 gap-16">
          <Input ref={day} label="Day" name="dobDay" inputMode="numeric" autoComplete="bday-day" defaultValue="27" invalid={result.parts.includes("day")} />
          <Input ref={month} label="Month" name="dobMonth" inputMode="numeric" autoComplete="bday-month" defaultValue="3" invalid={result.parts.includes("month")} />
          <Input ref={year} label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" invalid={result.parts.includes("year")} />
        </div>
      </Fieldset>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Continue</Button>
        <p role="status" className="text-content-regular text-success">
          {saved ? "Your date of birth is saved." : ""}
        </p>
      </div>
    </form>
  );
}
