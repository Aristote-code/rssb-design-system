import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

export function PeopleEvents() {
  return (
    <Timeline aria-label="Member record changes">
      <TimelineItem avatar={{ name: "Mukeshimana Ange" }} title="Mukeshimana Ange" time="10:42" dateTime="2026-11-28T10:42">
        Updated the phone number
      </TimelineItem>
      <TimelineItem avatar={{ name: "Uwase Mutoni" }} title="Uwase Mutoni" time="Yesterday" dateTime="2026-11-27">
        Added Keza Ishimwe as a dependant
      </TimelineItem>
      <TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean" time="20 Nov" dateTime="2026-11-20">
        Checked the national ID
      </TimelineItem>
    </Timeline>
  );
}
