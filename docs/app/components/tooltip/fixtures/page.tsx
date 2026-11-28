import type { Metadata } from "next";
import { TooltipCases } from "./cases";

export const metadata: Metadata = { title: "Tooltip fixtures", robots: { index: false } };

export default function TooltipFixtures() {
  return <TooltipCases />;
}
