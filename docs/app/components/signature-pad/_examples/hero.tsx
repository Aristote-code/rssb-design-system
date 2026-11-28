"use client";
import { SignaturePad } from "@/registry/ui/signature-pad";

/* A member signs the declaration on an employment injury claim. */
export function ClaimDeclaration() {
  return <SignaturePad label="Your signature" hint="By signing you confirm that the information in this claim is correct." name="signature" required />;
}
