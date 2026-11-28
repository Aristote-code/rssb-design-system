import type { Metadata } from "next";
import { FileUploadCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every state of the zone and the rows, one per [data-case] cell. */
export const metadata: Metadata = { title: "File upload fixtures", robots: { index: false } };

export default function FileUploadFixtures() {
  return <FileUploadCases />;
}
