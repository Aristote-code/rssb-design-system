"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

/** Controlled single checkbox: data-calls counts onCheckedChange calls, data-value is the last value. */
export function ControlledCase() {
  const [on, setOn] = React.useState(false);
  const [calls, setCalls] = React.useState(0);
  return (
    <div data-calls={calls} data-value={String(on)}>
      <Checkbox
        label="Send me my statement by email"
        checked={on}
        onCheckedChange={(next) => {
          setOn(next);
          setCalls((n) => n + 1);
        }}
      />
    </div>
  );
}

/** A controlled indeterminate box the parent never changes: it stays mixed after a click. */
export function StuckIndeterminateCase() {
  return <Checkbox label="Select all employees (stays mixed)" checked="indeterminate" onCheckedChange={() => undefined} />;
}

/** Select all over rows: the parent is indeterminate while some rows are ticked. */
export function SelectAllCase() {
  const rows = ["Uwase Aline", "Mugisha Eric", "Ingabire Diane"];
  const [picked, setPicked] = React.useState<string[]>(["Mugisha Eric"]);
  const all = picked.length === rows.length ? true : picked.length ? "indeterminate" : false;
  return (
    <div data-picked={picked.join(",")} className="grid">
      <Checkbox label="Select all employees" checked={all} onCheckedChange={(next) => setPicked(next ? rows : [])} />
      {rows.map((r) => (
        <Checkbox key={r} aria-label={`Select ${r}`} checked={picked.includes(r)} onCheckedChange={(next) => setPicked((p) => (next ? [...p, r] : p.filter((x) => x !== r)))} />
      ))}
    </div>
  );
}

/** Group, controlled: data-value is the list of ticked values. */
export function ControlledGroupCase() {
  const [value, setValue] = React.useState<string[]>([]);
  return (
    <div data-value={value.join(",")}>
      <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="benefits" value={value} onValueChange={setValue} required>
        <Checkbox value="pension" label="Old-age pension" />
        <Checkbox value="maternity" label="Maternity leave benefit" />
        <Checkbox value="medical" label="Medical scheme refund" />
        <Checkbox value="none" label="None of these" exclusive />
      </CheckboxGroup>
    </div>
  );
}

/** Form participation: a single checkbox and a group, read with FormData. */
export function FormCase() {
  const [data, setData] = React.useState("");
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setData(new URLSearchParams(new FormData(event.currentTarget) as unknown as Record<string, string>).toString());
      }}
      className="grid gap-8"
    >
      <Checkbox label="I confirm that the information I have given is correct" name="declaration" value="yes" required />
      <CheckboxGroup legend="How should we contact you?" name="channels" orientation="horizontal" defaultValue={["sms"]}>
        <Checkbox value="sms" label="SMS" />
        <Checkbox value="email" label="Email" />
        <Checkbox value="post" label="Post" disabled />
      </CheckboxGroup>
      <div>
        <Button type="submit" variant="outline" size="sm" data-testid="read-form">
          Read form data
        </Button>
      </div>
      <output data-testid="form-data">{data}</output>
    </form>
  );
}

/** Conditional follow-up: aria-expanded and aria-controls while the option reveals a question. */
export function ConditionalCase() {
  const [other, setOther] = React.useState(false);
  return (
    <div className="grid gap-8">
      <Checkbox label="Another benefit" checked={other} onCheckedChange={setOther} aria-expanded={other} aria-controls="other-benefit" />
      <div id="other-benefit" hidden={!other} data-testid="follow-up">
        <p className="m-0 text-caption-medium text-secondary">Name the benefit</p>
      </div>
    </div>
  );
}
