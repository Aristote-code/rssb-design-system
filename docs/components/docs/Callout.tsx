import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "@/registry/ui/icon";

/**
 * Callout. Awaiting component: chrome until RSSB has an Alert / Callout (icons are RSSB status icons).
 * (Not in the reference; designed for RSSB in the same language:
 * radius 11 card, 1px ring, subtle fill, 20px icon, label-sm title, body text).
 * Note uses the accent; warning uses the strong neutral until RSSB status colours exist.
 * `label` overrides the accessible name when several callouts share a title.
 */
export function Callout({
  tone = "note",
  title,
  label,
  children,
}: {
  tone?: "note" | "warning";
  title?: string;
  label?: string;
  children: ReactNode;
}) {
  const heading = title ?? (tone === "warning" ? "Warning" : "Note");
  return (
    <aside
      data-measure=""
      aria-label={label ?? heading}
      className={cn(
        "mt-24 flex gap-12 rounded-docs-lg p-16 ring-1 ring-inset",
        tone === "warning" ? "bg-bg-muted ring-border-strong" : "bg-accent-subtle ring-accent-border",
      )}
    >
      <Icon name={tone === "warning" ? "status-warning" : "status-info"} size={20} className={tone === "warning" ? "text-text-strong" : "text-accent-text"} />
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-label text-text-strong">{heading}</p>
        <div className="mt-4 text-sm tracking-label text-text-strong">{children}</div>
      </div>
    </aside>
  );
}
