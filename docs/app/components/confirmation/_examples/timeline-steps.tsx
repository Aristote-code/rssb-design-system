import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";
import { Timeline, TimelineItem } from "@/registry/ui/timeline";

export function PensionApplied() {
  return (
    <Confirmation
      titleAs="h2"
      title="Pension application sent"
      description="We will tell you by SMS at each stage."
      reference="PEN-2026-00731"
      nextSteps={
        <Timeline size="sm" aria-label="Stages of your application">
          <TimelineItem status="complete" title="Application sent" time="Today" />
          <TimelineItem status="current" title="Documents checked" time="Within 5 working days" />
          <TimelineItem status="upcoming" title="Pension calculated" />
          <TimelineItem status="upcoming" title="First payment" />
        </Timeline>
      }
      actions={
        <Button asChild>
          <a href="#application">Track my application</a>
        </Button>
      }
    />
  );
}
