"use client";
import * as React from "react";
import { SignaturePad, type SignatureValue } from "@/registry/ui/signature-pad";

/* onSignatureChange gives the PNG: ink on white in both themes, ready for the PDF. */
export function Preview() {
  const [value, setValue] = React.useState<SignatureValue>(null);
  return (
    <div className="flex flex-col gap-16">
      <SignaturePad label="Signature of the treating doctor" onSignatureChange={setValue} required />
      <div className="flex flex-col gap-8">
        <span className="text-caption-medium text-secondary">The PNG the product receives</span>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.dataUrl} alt={value.mode === "type" ? `Typed signature: ${value.name}` : "Drawn signature"} className="w-full rounded-md border border-default" />
        ) : (
          <span className="text-caption-regular text-muted">Nothing signed yet</span>
        )}
      </div>
    </div>
  );
}
