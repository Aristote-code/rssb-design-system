"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { IdNumberInput, checkIdNumber } from "@/registry/ui/id-number-input";

export function NationalIdField() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string>();
  const [sent, setSent] = React.useState("");
  return (
    <form
      noValidate
      className="flex flex-col gap-16"
      onSubmit={(e) => {
        e.preventDefault();
        const problem = checkIdNumber("national-id", value);
        setError(problem);
        setSent(problem ? "" : `Sent ${value.replace(/\s/g, "")}`);
      }}
    >
      <IdNumberInput required name="nationalId" value={value} onValueChange={(_clean, shown) => setValue(shown)} error={error} />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Continue</Button>
      </div>
      <p role="status" className="m-0 text-caption-regular text-secondary">{sent}</p>
    </form>
  );
}
