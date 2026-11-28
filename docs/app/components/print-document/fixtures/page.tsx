import type { Metadata } from "next";
import { PaymentReceipt } from "../_examples/hero";
import { Minimal } from "../_examples/minimal";
import { ContributionStatement } from "../_examples/statement";

/** Test fixture (not in the nav, not indexed): a receipt, a statement and a minimal certificate, one per [data-case] cell, for tests/print-document.test.mjs. */
export const metadata: Metadata = { title: "Print layout fixtures", robots: { index: false } };

export default function PrintDocumentFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <p className="m-0 text-feature-bold text-primary">Print layout fixtures</p>
      <div data-case="receipt"><PaymentReceipt /></div>
      <div data-case="statement"><ContributionStatement /></div>
      <div data-case="minimal"><Minimal /></div>
    </main>
  );
}
