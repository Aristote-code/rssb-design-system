import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

/* Employer account: who changed what, in a card beside the account details. */
export function AuditTrail() {
  return (
    <Card className="flex flex-col gap-16">
      <CardHeader>
        <CardTitle as="h3">Account activity</CardTitle>
      </CardHeader>
      <Timeline size="sm" aria-label="Account activity">
        <TimelineItem avatar={{ name: "Kamanzi Paul" }} title="Kamanzi Paul" time="Today, 08:15" dateTime="2026-11-28T08:15">
          Added Nshimiyimana Samuel as an employee
        </TimelineItem>
        <TimelineItem avatar={{ name: "Kamanzi Paul" }} title="Kamanzi Paul" time="Yesterday, 17:30" dateTime="2026-11-27T17:30">
          Changed the company phone number
        </TimelineItem>
        <TimelineItem icon="security-safe" tone="neutral" title="System" time="25 Nov, 07:58" dateTime="2026-11-25T07:58">
          Signed in from a new device in Kigali
        </TimelineItem>
        <TimelineItem avatar={{ name: "Mukamana Grace" }} title="Mukamana Grace" time="20 Nov, 10:02" dateTime="2026-11-20T10:02">
          Invited Kamanzi Paul as an administrator
        </TimelineItem>
      </Timeline>
    </Card>
  );
}
