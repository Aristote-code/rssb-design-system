import type { Metadata } from "next";
import { AlertCases } from "./cases";

export const metadata: Metadata = { title: "Alert fixtures", robots: { index: false } };

export default function AlertFixtures() {
  return <AlertCases />;
}
