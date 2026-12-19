import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { statusInfo } from "@/lib/status";
import { PageMarkdownActions } from "./PageMarkdownActions";
import { StatusBadge } from "./StatusBadge";

/** H2 section heading: 20/28 semibold (Untitled 20/30), mt 32 (40 from 768), AlignUI bottom border, anchor link. */
export function H2({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <h2
      id={id}
      className={cn(
        "mb-12 mt-32 border-b border-border pb-12 text-xl font-semibold tracking-heading text-text-strong md:mt-40",
        className,
      )}
    >
      <a href={`#${id}`} className="rounded-2xs">
        {children}
      </a>
    </h2>
  );
}

/**
 * H3 subsection heading: 16/24 semibold, mt 32, mb 8 (Untitled example and prose H3).
 * `as="h2"` keeps the h3 look with h2 semantics (intro page, where h3 is the top level).
 */
export function H3({
  id,
  children,
  className,
  as: El = "h3",
}: {
  id: string;
  children: ReactNode;
  className?: string;
  as?: "h2" | "h3";
}) {
  return (
    <El
      id={id}
      className={cn("mb-8 mt-32 text-md font-semibold tracking-body text-text-strong", className)}
    >
      <a href={`#${id}`} className="rounded-2xs">
        {children}
      </a>
    </El>
  );
}

export function P({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("prose-p", className)}>{children}</p>;
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="inline-code">{children}</code>;
}

/** Eyebrow + H1 + lead, then a dashed divider. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  status,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  /** A component's spec-meta status: anything but "approved" shows its badge beside the title and one line under it. */
  status?: string;
  children?: ReactNode;
}) {
  const s = status && status !== "approved" ? statusInfo(status) : null;
  return (
    <header>
      {eyebrow && <p className="mb-8 text-sm font-medium tracking-label text-accent-text">{eyebrow}</p>}
      <div className="flex flex-wrap items-center gap-x-12 gap-y-4">
        <h1 className="text-2xl font-semibold tracking-heading text-text-strong">{title}</h1>
        {s && <StatusBadge status={status!} />}
        <PageMarkdownActions />
      </div>
      {s && (
        <p data-doc-status={status} className="mt-8 text-sm font-medium tracking-label text-text-strong">
          {s.label}: {s.note}
        </p>
      )}
      {lead && <p data-measure="" className="mt-8 text-md tracking-body text-text">{lead}</p>}
      {children}
      <div aria-hidden="true" className="divider-dashed mt-24" />
    </header>
  );
}

/** Footer line: mono 12/16 below 768, 14/20 from 768. */
export function Footer() {
  return (
    <footer className="pb-16 pt-40 font-mono text-xs text-text-muted md:text-sm">
      © 2026 Rwanda Social Security Board.
    </footer>
  );
}
