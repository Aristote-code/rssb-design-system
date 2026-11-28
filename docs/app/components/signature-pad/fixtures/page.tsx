"use client";
import * as React from "react";
import { SignaturePad, type SignatureValue } from "@/registry/ui/signature-pad";

/** Test fixture (not in the nav, not indexed): draw, type, error, disabled and Kinyarwanda, one per [data-case] cell, for tests/signature-pad.test.mjs. */
export default function SignaturePadFixtures() {
  const [value, setValue] = React.useState<SignatureValue>(null);
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Signature pad fixtures</h1>
      <div data-case="draw">
        <SignaturePad label="Your signature" hint="By signing you confirm it is correct." name="signature" onSignatureChange={setValue} required />
        <output data-part="result" data-mode={value?.mode ?? ""} data-name={value?.name ?? ""}>
          {value ? value.dataUrl.slice(0, 22) : "empty"}
        </output>
      </div>
      <div data-case="type">
        <SignaturePad label="Typed" defaultMode="type" required />
      </div>
      <div data-case="error">
        <SignaturePad label="In error" error="Sign the declaration to send it" required />
      </div>
      <div data-case="disabled">
        <SignaturePad label="Disabled" hint="Already signed." disabled required />
      </div>
      <div data-case="rw" lang="rw">
        <SignaturePad label="Umukono wawe" text={{ draw: "Shushanya", type: "Andika", placeholder: "Sinya hejuru y'umurongo", undo: "Subiza inyuma", clear: "Siba" }} required />
      </div>
    </main>
  );
}
