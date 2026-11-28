"use client";
import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { SignaturePad, type SignatureValue } from "@/registry/ui/signature-pad";

/* Employer: confirm and sign the monthly contribution declaration. Errors show on submit. */
export function EmployerDeclaration() {
  const [agreed, setAgreed] = React.useState(false);
  const [sig, setSig] = React.useState<SignatureValue>(null);
  const [tried, setTried] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  return (
    <form
      noValidate
      className="flex flex-col gap-24"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (agreed && sig) setSent(true);
      }}
    >
      <Checkbox
        checked={agreed}
        onChange={(event) => setAgreed(event.target.checked)}
        label="I confirm the November 2026 declaration for Umucyo Ltd is complete and correct"
        error={tried && !agreed ? "Confirm the declaration to send it" : undefined}
        required
      />
      <SignaturePad label="Signature of the authorised person" onSignatureChange={setSig} error={tried && !sig ? "Sign the declaration to send it" : undefined} required />
      <div className="flex flex-wrap items-center gap-16">
        <Button type="submit">Send declaration</Button>
        <p role="status" className="m-0 text-caption-regular text-muted">
          {sent ? "Declaration sent" : ""}
        </p>
      </div>
    </form>
  );
}
