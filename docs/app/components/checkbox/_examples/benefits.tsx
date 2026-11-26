"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function BenefitsApplication() {
  const [benefits, setBenefits] = React.useState<string[]>([]);
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");
  const first = React.useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (benefits.length === 0) {
      setError("Select at least one benefit, or select I am not applying for a benefit");
      setStatus("");
      first.current?.focus();
      return;
    }
    setStatus(benefits.includes("none") ? "Saved: you are not applying for a benefit now." : `Saved: ${benefits.length} benefit${benefits.length > 1 ? "s" : ""} to apply for.`);
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <CheckboxGroup
        legend="Which benefits are you applying for?"
        hint="Select all that apply"
        name="benefits"
        required
        error={error}
        value={benefits}
        onValueChange={(next) => {
          setBenefits(next);
          if (next.length) setError("");
        }}
      >
        <Checkbox ref={first} value="pension" label="Old-age pension" description="Paid each month from the age of 60" />
        <Checkbox value="invalidity" label="Invalidity pension" description="If an illness or injury stops you working" />
        <Checkbox value="maternity" label="Maternity leave benefit" description="Up to 12 weeks of pay around the birth" />
        <Checkbox value="none" label="I am not applying for a benefit" exclusive />
      </CheckboxGroup>
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Continue</Button>
      </div>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {status}
      </p>
    </form>
  );
}
