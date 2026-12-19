/**
 * How a component's spec-meta `status` shows on the docs: the sidebar badge, the badge and line in
 * the page header, and the Status page. "approved" shows nothing beside a name; any other status
 * shows its badge and the line, so a product team sees it before copying the component.
 */
import type { BadgeTone } from "@/registry/ui/badge";

export type StatusInfo = { label: string; tone: BadgeTone; /** What it means for a product, after "<label>: ". */ note: string };

const KNOWN: Record<string, StatusInfo> = {
  approved: { label: "Approved", tone: "success", note: "reviewed and tested; use it in products." },
  draft: { label: "Draft", tone: "warning", note: "not for products until it is approved." },
};

export function statusInfo(status: string): StatusInfo {
  return KNOWN[status] ?? { label: status.charAt(0).toUpperCase() + status.slice(1), tone: "neutral", note: "not for products until it is approved." };
}

/** Statuses in the order the Status page explains them. */
export const STATUS_ORDER = Object.keys(KNOWN);
