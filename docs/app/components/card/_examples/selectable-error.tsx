"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function CoverLevel() {
  const [level, setLevel] = React.useState("");
  const [error, setError] = React.useState("");
  const [saved, setSaved] = React.useState("");
  const first = React.useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!level) {
      setError("Select a level of cover");
      setSaved("");
      first.current?.focus();
      return;
    }
    setSaved("Your cover level is saved.");
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <RadioGroup
        legend="Which level of cover do you want?"
        hint="You can change it once a year"
        name="coverLevel"
        required
        error={error}
        value={level}
        onValueChange={(next) => {
          setLevel(next);
          setError("");
        }}
      >
        <CardSelectable>
          <Radio ref={first} value="basic" label="Basic" description="Health centres and district hospitals" />
        </CardSelectable>
        <CardSelectable>
          <Radio value="full" label="Full" description="Also referral hospitals and specialists" />
        </CardSelectable>
      </RadioGroup>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Save cover level</Button>
        <p role="status" className="m-0 text-caption-regular text-secondary">
          {saved}
        </p>
      </div>
    </form>
  );
}
