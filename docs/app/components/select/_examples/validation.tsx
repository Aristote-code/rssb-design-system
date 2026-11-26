"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Select, SelectItem } from "@/registry/ui/select";
import { DISTRICTS } from "./places";
import { SECTORS } from "./sectors";

type Name = "sector" | "district";
type Values = Record<Name, string>;
type Errors = Partial<Record<Name, string>>;

/* A choice is never in the wrong format, so the only check is that one was made. */
const MESSAGES: Record<Name, string> = {
  sector: "Select the main sector of activity of the employer",
  district: "Select the district of the head office",
};
const check = (v: Values): Errors => ({
  sector: v.sector ? undefined : MESSAGES.sector,
  district: v.district ? undefined : MESSAGES.district,
});

export function EmployerStep() {
  const [values, setValues] = React.useState<Values>({ sector: "", district: "" });
  const [errors, setErrors] = React.useState<Errors>({});
  const [status, setStatus] = React.useState("");
  const refs = { sector: React.useRef<HTMLSelectElement>(null), district: React.useRef<HTMLSelectElement>(null) };

  const change = (name: Name) => (event: React.ChangeEvent<HTMLSelectElement>) => {
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    setStatus("");
    // Once a select shows an error, choosing an option clears it.
    if (errors[name]) setErrors({ ...errors, [name]: check(next)[name] });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = check(values);
    setErrors(next);
    const first = (["sector", "district"] as const).find((n) => next[n]);
    // A short form: focus the first select in error, which reads its label and error.
    if (first) refs[first].current?.focus();
    else setStatus("Employer details saved.");
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <Select
        ref={refs.sector}
        label="Sector of activity"
        required
        placeholder="Select a sector"
        name="sector"
        value={values.sector}
        onChange={change("sector")}
        error={errors.sector}
      >
        {SECTORS.map((s) => (
          <SelectItem key={s.value} value={s.value}>
            {s.label}
          </SelectItem>
        ))}
      </Select>
      <Select
        ref={refs.district}
        label="District of the head office"
        required
        placeholder="Select a district"
        name="district"
        value={values.district}
        onChange={change("district")}
        error={errors.district}
      >
        {DISTRICTS.map((d) => (
          <SelectItem key={d} value={d}>
            {d}
          </SelectItem>
        ))}
      </Select>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Continue</Button>
        <p role="status" className="text-content-regular text-success">
          {status}
        </p>
      </div>
    </form>
  );
}
