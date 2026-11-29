import type { Metadata } from "next";
import { Shell, type ShellCase } from "../../fixtures";

/** Test fixture (not in the nav, not indexed): one App shell filling the window, as a product draws it. It covers the docs chrome. */
export const metadata: Metadata = { title: "App shell full-window fixture", robots: { index: false } };

const CASES: Record<string, Omit<ShellCase, "id">> = {
  staff: { variant: "staff", long: true, persist: true },
  "staff-open": { variant: "staff", open: true },
  employer: { variant: "employer", long: true },
  member: { variant: "member", long: true },
  public: { variant: "public", long: true },
  rw: { variant: "member", rw: true, long: true },
};

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(CASES).map((c) => ({ case: c }));
}

export default async function FullWindowShell({ params }: { params: Promise<{ case: string }> }) {
  const { case: name } = await params;
  return (
    /* The window is this box: it covers the docs chrome and scrolls like a product's window. */
    <div data-case={name} className="fixed inset-0 z-overlay overflow-y-auto bg-page">
      <Shell id={`full-${name}`} {...CASES[name]} />
    </div>
  );
}
