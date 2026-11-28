"use client";
import { SignaturePad } from "@/registry/ui/signature-pad";

/* Error on submit, and disabled once the declaration is sent. */
export function States() {
  return (
    <div className="flex flex-col gap-32">
      <SignaturePad label="Your signature" error="Sign the declaration to send it" required />
      <SignaturePad label="Employer's signature" hint="Signed on 12 November 2026. The declaration is sent." disabled required />
    </div>
  );
}
