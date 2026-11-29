import type { Metadata } from "next";
import { CommentCases } from "./cases";

/** Test fixture (not in the nav, not indexed): a thread with own and others' notes, internal and edited ones, an empty thread, a read-only one and translated words, one per [data-case] cell, for tests/comment-thread.test.mjs. */
export const metadata: Metadata = { title: "Comment thread fixtures", robots: { index: false } };

export default function CommentThreadFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Comment thread fixtures</h1>
      <CommentCases />
    </main>
  );
}
