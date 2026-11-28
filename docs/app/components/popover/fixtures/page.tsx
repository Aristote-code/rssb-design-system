import type { Metadata } from "next";
import { PopoverCases } from "./cases";

export const metadata: Metadata = { title: "Popover fixtures", robots: { index: false } };

export default function PopoverFixtures() {
  return <PopoverCases />;
}
