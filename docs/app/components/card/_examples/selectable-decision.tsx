"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { Textarea } from "@/registry/ui/textarea";

/* A checker's decision on a claim a colleague prepared (maker-checker). Request changes and Reject ask for the reason inside their card. */
export function CheckerDecision() {
  const [decision, setDecision] = React.useState("");
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState("");
  const first = React.useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!decision) {
      setError("Select your decision on this claim");
      setDone("");
      first.current?.focus();
      return;
    }
    setDone("Your decision is recorded. The claim has moved on.");
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <RadioGroup
        legend="Your decision on claim CLM-2026-0142"
        hint="Prepared by Mugisha Eric on 24 November 2026"
        name="decision"
        required
        error={error}
        value={decision}
        onValueChange={(next) => {
          setDecision(next);
          setError("");
          setDone("");
        }}
      >
        <CardSelectable icon="tick-circle">
          <Radio ref={first} value="approve" label="Approve" description="The claim goes to payment" />
        </CardSelectable>
        <CardSelectable icon="edit">
          <Radio
            value="changes"
            label="Request changes"
            description="The claim goes back to Mugisha Eric"
            reveal={<Textarea label="What needs to change" name="changesReason" rows={3} required />}
          />
        </CardSelectable>
        <CardSelectable icon="close-circle">
          <Radio
            value="reject"
            label="Reject"
            description="The member is told why, and can appeal"
            reveal={<Textarea label="Reason for rejecting" hint="The member will read this" name="rejectReason" rows={3} required />}
          />
        </CardSelectable>
      </RadioGroup>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Submit decision</Button>
        <p role="status" className="m-0 text-caption-regular text-secondary">
          {done}
        </p>
      </div>
    </form>
  );
}
