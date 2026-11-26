"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";

export function ClaimDeclaration() {
  const [confirmed, setConfirmed] = React.useState(false);
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");
  const box = React.useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!confirmed) {
      setError("Confirm that the information is correct to send your claim");
      setStatus("");
      box.current?.focus();
      return;
    }
    setStatus("Your claim has been sent. Reference CLM-2026-118402.");
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <h3 className="m-0 text-content-bold text-primary">Before you send your claim</h3>
      <Checkbox
        ref={box}
        name="declaration"
        label="I confirm that the information I have given is correct"
        description="Giving false information can stop your benefit and may be reported"
        required
        checked={confirmed}
        error={error}
        onCheckedChange={(next) => {
          setConfirmed(next);
          if (next) setError("");
        }}
      />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Send claim</Button>
      </div>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {status}
      </p>
    </form>
  );
}
