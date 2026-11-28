import type { Metadata } from "next";
import { ToastCases } from "./cases";

export const metadata: Metadata = { title: "Toast fixtures", robots: { index: false } };

export default function ToastFixtures() {
  return <ToastCases />;
}
