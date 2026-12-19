"use client";
import { Rating } from "@/registry/ui/rating";

/** Test fixture (not in the nav, not indexed): input at each size, labels, clearable, read-only with halves, error, disabled and Kinyarwanda, one per [data-case] cell, for tests/rating.test.mjs. */
export default function RatingFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Rating fixtures</h1>
      <div data-case="input">
        <Rating label="Service" text={{ stars: ["Very poor", "Poor", "Okay", "Good", "Excellent"] }} defaultValue={3} name="service" required />
      </div>
      <div data-case="sizes" className="flex flex-col gap-16">
        <Rating size="sm" label="Small" defaultValue={2} hideNecessity />
        <Rating size="md" label="Medium" defaultValue={2} hideNecessity />
        <Rating size="lg" label="Large" defaultValue={2} hideNecessity />
      </div>
      <div data-case="clearable">
        <Rating label="Optional" defaultValue={3} clearable />
      </div>
      <div data-case="read-only" className="flex flex-col gap-8">
        <Rating readOnly label="Kibagabaga Hospital" value={4.5} count={128} />
        <Rating readOnly size="sm" label="Small" value={3.2} />
        <Rating readOnly size="lg" label="Large" value={2} showValue={false} />
      </div>
      <div data-case="error">
        <Rating label="Service in error" error="Choose a rating from 1 to 5 stars" required />
      </div>
      <div data-case="disabled">
        <Rating label="Claim" hint="You can rate it once the claim is closed." defaultValue={2} disabled required />
      </div>
      <div data-case="rw" lang="rw">
        <Rating label="Serivisi wahawe ku ivuriro yari imeze ite?" defaultValue={5} text={{ star: (v) => `Inyenyeri ${v}`, stars: ["Mbi cyane", "Mbi", "Biringaniye", "Nziza", "Nziza cyane"] }} required />
      </div>
    </main>
  );
}
