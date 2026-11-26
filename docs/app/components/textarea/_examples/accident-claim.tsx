"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Textarea } from "@/registry/ui/textarea";

const LIMIT = 1000;

/* The form's own check, on submit: empty, or longer than the limit. */
function check(text: string) {
  if (text.trim() === "") return "Describe what happened";
  if (text.length > LIMIT) return `Description of what happened must be ${LIMIT.toLocaleString("en")} characters or less`;
  return undefined;
}

export function AccidentAtWork() {
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [saved, setSaved] = React.useState(false);
  const field = React.useRef<HTMLTextAreaElement>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = check(text);
    setError(problem);
    setSaved(!problem);
    // One field: focus it, so its error is read.
    if (problem) field.current?.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <Textarea
        ref={field}
        label="Describe what happened"
        hint="Say what you were doing, where you were and how you were hurt. You can add photos and a medical report in the next step."
        required
        characterLimit={LIMIT}
        rows={5}
        maxRows={12}
        name="whatHappened"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setSaved(false);
          // Once in error, check again on every change and clear it as soon as the text is right.
          if (error) setError(check(event.target.value));
        }}
        error={error}
      />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Continue</Button>
        <p role="status" className="text-content-regular text-success">
          {saved ? "Your description is saved." : ""}
        </p>
      </div>
    </form>
  );
}
