/**
 * The live Don'ts of Badge's Figma page, drawn with the real component so designers see the
 * mistake itself. Each is the bad example of the same title in specs/badge.md. The restyled
 * badge, the colour-name variant, the free icon and the dot cannot be drawn with RSSB props, so
 * those four show their code only.
 */
import type * as React from "react";
import { Badge } from "@/registry/ui/badge";

/* An action in a badge: it looks like a status and cannot be focused or pressed. */
function PayNow() {
  return <Badge variant="primary">Pay now</Badge>;
}

function DateInABadge() {
  return <Badge variant="warning">15 December 2026</Badge>;
}

/** Keyed by the ### title of the bad example in specs/badge.md. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "A badge used as a button (review only)": <PayNow />,
    "A date in a badge (review only)": <DateInABadge />,
  };
}
