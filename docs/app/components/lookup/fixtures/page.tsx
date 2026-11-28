import type { Metadata } from "next";
import { Eligible } from "../_examples/eligible";
import { CheckCover } from "../_examples/hero";
import { Ineligible } from "../_examples/ineligible";
import { Invalid } from "../_examples/invalid";
import { Loading } from "../_examples/loading";
import { NotFound } from "../_examples/not-found";
import { Translated } from "../_examples/translated";

/** Test fixture (not in the nav, not indexed): the interactive lookup and every result status, one per [data-case] cell, for tests/lookup.test.mjs. */
export const metadata: Metadata = { title: "Lookup fixtures", robots: { index: false } };

export default function LookupFixtures() {
  return (
    <main id="main" className="flex max-w-dialog-lg-width flex-col gap-48 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Lookup fixtures</h1>
      <div data-case="interactive"><CheckCover /></div>
      <div data-case="eligible"><Eligible /></div>
      <div data-case="ineligible"><Ineligible /></div>
      <div data-case="not-found"><NotFound /></div>
      <div data-case="loading"><Loading /></div>
      <div data-case="invalid"><Invalid /></div>
      <div data-case="fr"><Translated /></div>
    </main>
  );
}
