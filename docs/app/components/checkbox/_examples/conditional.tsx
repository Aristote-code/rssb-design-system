"use client";

import * as React from "react";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";
import { Input } from "@/registry/ui/input";

export function ReasonsForLeaving() {
  const [other, setOther] = React.useState(false);
  const followUp = React.useId();

  return (
    <CheckboxGroup legend="Why did you stop working for this employer?" hint="Select all that apply" name="reasons" required>
      <Checkbox value="retired" label="I retired" />
      <Checkbox value="contract" label="My contract ended" />
      <Checkbox
        value="other"
        label="Another reason"
        onCheckedChange={setOther}
        aria-expanded={other}
        aria-controls={followUp}
      />
      <div id={followUp} hidden={!other} className="ps-32 pb-8">
        <Input label="Tell us the reason" name="otherReason" required />
      </div>
    </CheckboxGroup>
  );
}
