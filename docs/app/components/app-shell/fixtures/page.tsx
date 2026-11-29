import type { Metadata } from "next";
import { Shell } from "./fixtures";

/** Test fixture (not in the nav, not indexed): every variant contained in a box, one per [data-case]. Full-window cases are at ./full/<case>. */
export const metadata: Metadata = { title: "App shell fixtures", robots: { index: false } };

const CASES = [
  { id: "staff", variant: "staff" },
  { id: "staff-collapsed", variant: "staff", defaultCollapsed: true },
  { id: "staff-compact", variant: "staff", layout: "compact" },
  { id: "employer", variant: "employer" },
  { id: "member", variant: "member" },
  { id: "member-compact", variant: "member", layout: "compact" },
  { id: "public", variant: "public" },
  { id: "rw", variant: "member", rw: true },
] as const;

export default function AppShellFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1 className="m-0 text-highlight-medium text-primary">App shell fixtures</h1>
      {CASES.map((c) => (
        <section key={c.id} data-case={c.id} aria-label={c.id} className="h-[calc(var(--rssb-space-64)_*_8)] overflow-hidden rounded-lg border border-solid border-default">
          <Shell contained {...c} />
        </section>
      ))}
    </main>
  );
}
