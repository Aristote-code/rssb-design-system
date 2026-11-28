"use client";
import { Rating } from "@/registry/ui/rating";

/* Error and disabled. */
export function States() {
  return (
    <div className="flex flex-col gap-24">
      <Rating label="How was the service at the facility?" error="Choose a rating from 1 to 5 stars" required />
      <Rating label="How was your claim handled?" hint="You can rate it once the claim is closed." disabled required />
    </div>
  );
}
