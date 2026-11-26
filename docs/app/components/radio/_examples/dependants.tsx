"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function DependantsQuestion() {
  const [answer, setAnswer] = React.useState("");
  const [error, setError] = React.useState("");
  const [next, setNext] = React.useState("");
  const yes = React.useRef<HTMLInputElement>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!answer) {
      setError("Select yes if you have dependants");
      setNext("");
      yes.current?.focus();
      return;
    }
    setNext(answer === "yes" ? "Next: add your dependants." : "Next: check your answers.");
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <RadioGroup
        legend="Do you have dependants?"
        hint="Children under 21, or a spouse who depends on your income"
        name="hasDependants"
        orientation="horizontal"
        required
        error={error}
        value={answer}
        onValueChange={(value) => {
          setAnswer(value);
          setError("");
          setNext("");
        }}
      >
        <Radio ref={yes} value="yes" label="Yes" />
        <Radio value="no" label="No" />
      </RadioGroup>
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Continue</Button>
        <p role="status" className="m-0 text-content-regular text-primary">
          {next}
        </p>
      </div>
    </form>
  );
}
