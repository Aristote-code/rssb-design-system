"use client";
import { SignaturePad } from "@/registry/ui/signature-pad";

/* Type: the full name is the signature, for anyone who cannot draw (keyboard, screen reader). */
export function Typed() {
  return <SignaturePad label="Your signature" defaultMode="type" required />;
}
