import type { Metadata } from "next";
import { Badge } from "@/registry/ui/badge";
import { Timeline, TimelineComment, TimelineItem, type TimelineSize } from "@/registry/ui/timeline";

/** Test fixture (not in the nav, not indexed): both sizes with avatar, icon and plain events, every stage status, a comment, unread and translated words, one per [data-case] cell, for tests/timeline.test.mjs. */
export const metadata: Metadata = { title: "Timeline fixtures", robots: { index: false } };

export default function TimelineFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Timeline fixtures</h1>
      {(["sm", "md"] as TimelineSize[]).map((s) => (
        <div key={s} data-case={`size-${s}`}>
          <Timeline size={s} aria-label={`Claim history ${s}`}>
            <TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean" time="2 hours ago" dateTime="2026-11-28T08:40">
              <span className="flex flex-wrap items-center gap-8">
                Changed the status <Badge variant="primary">In review</Badge> to <Badge variant="success">Approved</Badge>
              </span>
              <TimelineComment>Invoice and treatment sheet match.</TimelineComment>
            </TimelineItem>
            <TimelineItem icon="receipt-text" title="System" time="25 Nov" dateTime="2026-11-25">
              Claim received
            </TimelineItem>
            <TimelineItem title="Plain event" time="20 Nov">
              No indicator given
            </TimelineItem>
          </Timeline>
        </div>
      ))}
      <div data-case="stages">
        <Timeline aria-label="Stages">
          <TimelineItem status="complete" title="Claim sent" time="25 Nov" dateTime="2026-11-25" />
          <TimelineItem status="error" title="Payment failed" />
          <TimelineItem status="current" title="Medical review" />
          <TimelineItem status="upcoming" title="Payment" />
        </Timeline>
      </div>
      <div data-case="unread">
        <Timeline size="sm" aria-label="Notifications">
          <TimelineItem icon="tick-circle" tone="success" title="Claim approved" time="2 hours ago" unread>
            Paid within 5 days.
          </TimelineItem>
          <TimelineItem icon="document-text" tone="neutral" title="Statement ready" time="1 Nov">
            In Documents.
          </TimelineItem>
        </Timeline>
      </div>
      <div data-case="rw" lang="rw">
        <Timeline aria-label="Aho ikirego kigeze" text={{ complete: "Byarangiye", current: "Birakorwa", upcoming: "Ntibiratangira" }}>
          <TimelineItem status="complete" title="Ikirego cyoherejwe cyakiriwe n'umukozi ushinzwe ibirego ku bitaro bya Kibagabaga" time="25 Ugu" />
          <TimelineItem status="current" title="Isuzuma ry'ubuvuzi" />
        </Timeline>
      </div>
    </main>
  );
}
