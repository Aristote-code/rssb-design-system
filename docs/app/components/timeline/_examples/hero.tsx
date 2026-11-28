import { Badge } from "@/registry/ui/badge";
import { DocumentItem } from "@/registry/ui/document-item";
import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

/* Claims officer: the history of one claim, newest first. */
export function ClaimHistory() {
  return (
    <Timeline aria-label="History of claim CLM-2026-0142">
      <TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean" time="2 hours ago" dateTime="2026-11-28T08:40">
        <span className="flex flex-wrap items-center gap-8">
          Changed the status <Badge variant="primary">In review</Badge> to <Badge variant="success">Approved</Badge>
        </span>
        <TimelineComment>Invoice and treatment sheet match. Approved for RWF 48,300.</TimelineComment>
      </TimelineItem>
      <TimelineItem avatar={{ name: "Uwase Mutoni" }} title="Uwase Mutoni" time="Yesterday, 16:12" dateTime="2026-11-27T16:12">
        Added a document
        <DocumentItem name="prescription-kibagabaga.pdf" fileSize="PDF, 212 KB" date="27 Nov 2026" downloadHref="#prescription" />
      </TimelineItem>
      <TimelineItem icon="receipt-text" title="System" time="25 Nov, 09:03" dateTime="2026-11-25T09:03">
        Claim received from Kibagabaga District Hospital
      </TimelineItem>
    </Timeline>
  );
}
