"use client";
import { Rating } from "@/registry/ui/rating";

/* An optional question: press the chosen star again to clear the answer. */
export function Clearable() {
  return <Rating label="How easy was it to find the pharmacy?" hint="Press the chosen star again to clear it." defaultValue={3} clearable />;
}
