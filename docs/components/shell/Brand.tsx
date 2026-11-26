import Link from "next/link";
import { SITE } from "@/lib/nav";

/** Logo slot: text only until the RSSB logo artwork is supplied. */
export function Logo() {
  return (
    <Link
      href="/introduction"
      className="inline-flex h-36 shrink-0 items-center rounded-xs text-sm font-semibold tracking-label text-text-strong"
    >
      {SITE.name}
    </Link>
  );
}

/** Static version label (reference: version switch, 24 tall, label-xs). No menu: one version exists. */
export function VersionLabel() {
  return (
    <span className="inline-flex h-24 shrink-0 items-center rounded-docs-sm bg-bg-muted px-6 text-xs font-medium text-text ring-1 ring-inset ring-border-strong">
      {SITE.version}
    </span>
  );
}

/** Small uppercase tag (reference: FREE / PRO tag, 16 tall, radius 5, 11px). */
export function Tag({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "accent" }) {
  return (
    <span
      className={
        tone === "accent"
          ? "inline-flex h-16 items-center rounded-2xs bg-accent-subtle px-5 text-tag font-semibold uppercase text-accent-text"
          : "inline-flex h-16 items-center rounded-2xs bg-bg-muted px-5 text-tag font-semibold uppercase text-text-muted"
      }
    >
      {children}
    </span>
  );
}
