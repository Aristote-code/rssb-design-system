import { Timeline, TimelineComment, TimelineItem } from "@/registry/ui/timeline";

/* Kinyarwanda: the stage words come from text, the labels from the translation files. */
export function TranslatedStages() {
  return (
    <Timeline lang="rw" aria-label="Aho ikirego cyawe kigeze" text={{ complete: "Byarangiye", current: "Birakorwa", upcoming: "Ntibiratangira", error: "Byanze", unread: "Ntibirasomwa" }}>
      <TimelineItem status="complete" title="Ikirego cyoherejwe" time="25 Ugu" dateTime="2026-11-25" />
      <TimelineItem status="current" title="Isuzuma ry'ubuvuzi">
        Umukozi ushinzwe ibirego arimo gusuzuma ubuvuzi wahawe.
      </TimelineItem>
      <TimelineItem status="upcoming" title="Kwishyurwa" />
    </Timeline>
  );
}
