import type { Metadata } from "next";
import { EditableCardCases } from "./cases";

/** Test fixture (not in the nav, not indexed): reading, editing, read only, saving, field error and failed save, one per [data-case] cell, for tests/editable-card.test.mjs. */
export const metadata: Metadata = { title: "Editable card fixtures", robots: { index: false } };

export default function EditableCardFixtures() {
  return <EditableCardCases />;
}
