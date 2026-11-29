"use client";

import { useId, useRef } from "react";
import { Badge } from "@/registry/ui/badge";
import { ScrollArea } from "@/registry/ui/scroll-area";
import { SectionNav } from "@/registry/ui/section-nav";

const SECTIONS = [
  { id: "case-summary", label: "Summary", icon: "document-text" as const, body: "Occupational injury at Umucyo Builders Ltd on 12 October 2026. The member fell from scaffolding on the Kimihurura site." },
  { id: "case-member", label: "Member", icon: "profile-circle" as const, body: "Niyonsaba Jean Paul, RSSB number 10467015E, mason since March 2021. Contributions paid up to September 2026." },
  { id: "case-employer", label: "Employer", icon: "building" as const, body: "Umucyo Builders Ltd, TIN 102938475. The accident report was filed 2 days after the incident." },
  { id: "case-medical", label: "Medical reports", icon: "health" as const, count: 2, body: "King Faisal Hospital: fracture of the left wrist, 6 weeks of rest. Physiotherapy report pending." },
  { id: "case-documents", label: "Documents", icon: "document-copy" as const, count: 4, body: "Accident report, medical certificate, payslips for August and September, national ID." },
  { id: "case-decision", label: "Decision", icon: "tick-circle" as const, body: "Temporary incapacity benefit: 6 weeks at 100% of the daily wage." },
];

/* The box always overflows, so it is a named Tab stop from the first render (role and tabIndex),
   not only once ScrollArea has measured it after hydration.
   This example is drawn more than once on the docs page, so its landmarks (the nav, the scroll box)
   take names that differ per drawing, and the hero's section headings are h2 (the page goes h1, then
   the hero). On a product screen leave the props out. */
export function CaseReview({ title = "Case sections", label = "Case details", headingAs: Heading = "h3" }: { title?: string; label?: string; headingAs?: "h2" | "h3" }) {
  const scroller = useRef<HTMLDivElement>(null);
  /* Section ids must be unique on the page; this example is drawn more than once. */
  const prefix = useId().replace(/:/g, "");
  const items = SECTIONS.map((s) => ({ ...s, id: `${prefix}-${s.id}` }));
  return (
    <div className="grid w-full gap-24 lg:grid-cols-[auto_1fr]">
      <SectionNav title={title} items={items} scrollRoot={scroller} offset={16} className="lg:w-sidenav-width" />
      <div className="rounded-lg border border-default bg-surface">
        <ScrollArea ref={scroller} role="region" tabIndex={0} aria-label={label} fade={false} className="max-h-[calc(var(--rssb-space-64)_*_6)]">
          <div className="flex flex-col gap-24 p-24">
            {items.map((s) => (
              <section key={s.id} id={s.id} className="flex flex-col gap-8 pb-48">
                <div className="flex items-center gap-8">
                  <Heading className="m-0 text-content-bold text-primary">{s.label}</Heading>
                  {s.count ? <Badge size="sm">{s.count}</Badge> : null}
                </div>
                <p className="m-0 text-content-regular text-secondary">{s.body}</p>
              </section>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
