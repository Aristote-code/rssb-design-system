"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Textarea } from "@/registry/ui/textarea";

const LIMIT = 2000;
type Name = "facility" | "whatWentWrong";
type Errors = Partial<Record<Name, string>>;

/* The form's own checks, on submit. */
function validate(data: FormData): Errors {
  const facility = String(data.get("facility") ?? "").trim();
  const what = String(data.get("whatWentWrong") ?? "");
  return {
    facility: facility ? undefined : "Enter the name of the hospital, health centre or pharmacy",
    whatWentWrong:
      what.trim() === ""
        ? "Say what went wrong at the health facility"
        : what.length > LIMIT
          ? `What went wrong must be ${LIMIT.toLocaleString("en")} characters or less`
          : undefined,
  };
}

export function HealthFacilityComplaint() {
  const [errors, setErrors] = React.useState<Errors>({});
  const [sent, setSent] = React.useState(false);
  const refs = { facility: React.useRef<HTMLInputElement>(null), whatWentWrong: React.useRef<HTMLTextAreaElement>(null) };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate(new FormData(event.currentTarget));
    setErrors(next);
    const first = (["facility", "whatWentWrong"] as Name[]).find((n) => next[n]);
    setSent(!first);
    // Three fields or fewer: focus the first field in error.
    if (first) refs[first].current?.focus();
  };

  /* Once a field shows an error, check it again on every change and clear it as soon as it is right. */
  const recheck = (name: Name) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSent(false);
    if (!errors[name] || !event.currentTarget.form) return;
    const next = validate(new FormData(event.currentTarget.form));
    setErrors((e) => ({ ...e, [name]: next[name] }));
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <Input ref={refs.facility} label="Name of the health facility" required name="facility" onChange={recheck("facility")} error={errors.facility} />
      <Textarea
        ref={refs.whatWentWrong}
        label="What went wrong"
        hint="Up to 2,000 characters. Say what happened, on what day, and who you spoke to."
        required
        characterLimit={LIMIT}
        countThreshold={0.75}
        rows={6}
        maxRows={16}
        name="whatWentWrong"
        onChange={recheck("whatWentWrong")}
        error={errors.whatWentWrong}
      />
      <Textarea label="What you would like to happen" hint="For example, a refund of what you paid" rows={2} maxRows={6} name="outcome" />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Send complaint</Button>
        <p role="status" className="text-content-regular text-success">
          {sent ? "Your complaint is sent." : ""}
        </p>
      </div>
    </form>
  );
}
