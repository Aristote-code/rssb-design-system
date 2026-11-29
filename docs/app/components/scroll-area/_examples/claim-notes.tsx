import { ScrollArea } from "@/registry/ui/scroll-area";

const NOTES = [
  ["Habimana Jean", "Today, 10:42", "Called the facility: the invoice total matches the treatment sheet."],
  ["Habimana Jean", "Today, 09:15", "Asked the member for a clearer copy of the prescription."],
  ["Mukeshimana Ange", "Yesterday, 16:03", "Checked membership: active since March 2019, contributions up to date."],
  ["System", "Yesterday, 15:58", "Claim received from Kibagabaga District Hospital."],
  ["Mukeshimana Ange", "25 Nov, 11:20", "Duplicate check: no other claim for this visit."],
];

/* Claims officer: the notes on a case scroll in the side panel, newest first. */
export function CaseNotes() {
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea aria-label="Notes on claim CLM-2026-0142" className="max-h-menu-max-height">
        <ol className="m-0 flex list-none flex-col p-0">
          {NOTES.map(([who, when, text]) => (
            <li key={when} className="flex flex-col gap-4 border-b border-default px-16 py-12 last:border-b-0">
              <span className="flex flex-wrap items-baseline gap-x-8">
                <span className="text-caption-bold text-primary">{who}</span>
                <span className="text-label-sm text-muted">{when}</span>
              </span>
              <span className="text-caption-regular text-secondary">{text}</span>
            </li>
          ))}
        </ol>
      </ScrollArea>
    </div>
  );
}
