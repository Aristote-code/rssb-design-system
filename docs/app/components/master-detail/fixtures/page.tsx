import type { Metadata } from "next";
import { DisabledRow } from "../_examples/disabled-row";
import { EmptyQueue } from "../_examples/empty-queue";
import { ClaimsQueue } from "../_examples/hero";
import { NothingSelected } from "../_examples/nothing-selected";
import { Translated } from "../_examples/translated";

/** Test fixture (not in the nav, not indexed): the claims queue, nothing selected, an empty queue, a disabled row and Kinyarwanda, one per [data-case] cell, for tests/master-detail.test.mjs. */
export const metadata: Metadata = { title: "Master-detail fixtures", robots: { index: false } };

export default function MasterDetailFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Master-detail fixtures</h1>
      <div data-case="queue"><ClaimsQueue /></div>
      <div data-case="nothing"><NothingSelected /></div>
      <div data-case="empty"><EmptyQueue /></div>
      <div data-case="disabled"><DisabledRow /></div>
      <div data-case="rw"><Translated /></div>
    </main>
  );
}
