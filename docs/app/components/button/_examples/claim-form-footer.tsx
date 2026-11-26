"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";

export default function ClaimFormFooter() {
  const [submitting, setSubmitting] = React.useState(false);
  const [message, setMessage] = React.useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("Sending your claim…");
    // Send the claim here. This one waits two seconds.
    window.setTimeout(() => {
      setSubmitting(false);
      setMessage("Claim submitted. We will email you when it has been reviewed.");
    }, 2000);
  }

  return (
    <form noValidate onSubmit={submit} className="flex w-full flex-col gap-16">
      <div className="flex flex-wrap items-center justify-between gap-8 border-t border-default pt-24">
        <Button variant="outline" leadingIcon="arrow-left">
          Back
        </Button>
        <div className="flex flex-wrap gap-8">
          <Button variant="secondary">Save draft</Button>
          <Button type="submit" loading={submitting} leadingIcon="tick-circle">
            Submit claim
          </Button>
        </div>
      </div>
      <p role="status" className="text-caption-regular text-secondary">
        {message}
      </p>
    </form>
  );
}
