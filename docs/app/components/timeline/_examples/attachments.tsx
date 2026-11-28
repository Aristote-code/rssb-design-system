import { DocumentItem } from "@/registry/ui/document-item";
import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

export function Attachments() {
  return (
    <Timeline aria-label="Documents added">
      <TimelineItem avatar={{ name: "Uwase Mutoni" }} title="Uwase Mutoni" time="Yesterday" dateTime="2026-11-27">
        Added 2 documents
        <DocumentItem name="medical-report.pdf" fileSize="PDF, 85 KB" date="27 Nov 2026" status="to-review" downloadHref="#report" />
        <DocumentItem name="receipt-pharmacy.jpg" fileSize="JPG, 1.2 MB" date="27 Nov 2026" status="to-review" downloadHref="#receipt" />
      </TimelineItem>
    </Timeline>
  );
}
