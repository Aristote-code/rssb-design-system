"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

/* The check runs against the national ID register; here a short wait stands in for it. */
export function NationalIdChecked() {
  const [value, setValue] = React.useState("1 1990 8 0012345 0 12");
  const [checked, setChecked] = React.useState(false);
  const [checking, setChecking] = React.useState(false);

  return (
    <div className="flex flex-col gap-16">
      <Input
        label="National ID number"
        hint="16 digits, as on the ID card"
        required
        name="nationalId"
        inputMode="numeric"
        spellCheck={false}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setChecked(false);
        }}
        success={checked ? "Matches the national ID register: Ineza Julie" : undefined}
      />
      <div className="flex flex-wrap gap-8">
        <Button
          variant="outline"
          loading={checking}
          onClick={() => {
            setChecking(true);
            window.setTimeout(() => {
              setChecking(false);
              setChecked(true);
            }, 600);
          }}
        >
          Check ID number
        </Button>
      </div>
    </div>
  );
}
