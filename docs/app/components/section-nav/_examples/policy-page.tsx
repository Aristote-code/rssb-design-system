"use client";

import { useRef } from "react";
import { ScrollArea } from "@/registry/ui/scroll-area";
import { SectionNav } from "@/registry/ui/section-nav";

const SECTIONS = [
  { id: "pol-overview", label: "Overview", body: "The old-age pension is paid every month to members who reach 60 and have contributed for at least 15 years." },
  { id: "pol-eligibility", label: "Who can apply", body: "Members aged 60 or more with 180 months of contributions. Members who stop working at 55 can apply for an early pension." },
  { id: "pol-documents", label: "Documents you need", body: "Your national ID, a bank or mobile money account in your name, and your last employer's certificate of service." },
  { id: "pol-apply", label: "How to apply", body: "Apply in the RSSB app, on the member portal or at any RSSB branch. You can follow your request with your RSSB number." },
];

export function PensionGuide() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div className="grid w-full gap-32 lg:grid-cols-[1fr_auto]">
      <ScrollArea ref={scroller} role="region" tabIndex={0} aria-label="Old-age pension guide" fade={false} className="max-h-[calc(var(--rssb-space-64)_*_5)]">
        <div className="flex flex-col gap-24">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="flex flex-col gap-8 pb-64">
              <h3 className="m-0 text-highlight-medium text-primary">{s.label}</h3>
              <p className="m-0 text-content-regular text-secondary">{s.body}</p>
            </section>
          ))}
        </div>
      </ScrollArea>
      <SectionNav variant="line" title="In this guide" items={SECTIONS} scrollRoot={scroller} offset={8} className="lg:w-sidenav-width" />
    </div>
  );
}
