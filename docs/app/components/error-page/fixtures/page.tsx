import type { Metadata } from "next";
import { Forbidden } from "../_examples/forbidden";
import { NotFound } from "../_examples/hero";
import { Maintenance } from "../_examples/maintenance";
import { ServerError } from "../_examples/server-error";
import { Translated } from "../_examples/translated";

/** Test fixture (not in the nav, not indexed): the four kinds and Kinyarwanda, one per [data-case] cell, for tests/error-page.test.mjs. */
export const metadata: Metadata = { title: "Error page fixtures", robots: { index: false } };

export default function ErrorPageFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <p className="m-0 text-feature-bold text-primary">Error page fixtures</p>
      <div data-case="not-found"><NotFound /></div>
      <div data-case="forbidden"><Forbidden /></div>
      <div data-case="server-error"><ServerError /></div>
      <div data-case="maintenance"><Maintenance /></div>
      <div data-case="rw"><Translated /></div>
    </main>
  );
}
