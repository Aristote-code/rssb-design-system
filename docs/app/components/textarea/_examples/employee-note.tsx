import { Button } from "@/registry/ui/button";
import { Textarea } from "@/registry/ui/textarea";

/* A staff tool: earlier notes on the member's record, then a new note. Notes are for colleagues, so
   they say what was done and what is next, without the member's medical details. */
const notes = [
  { by: "Jean Mugisha", on: "4 November 2026", text: "Employer confirmed by phone that the September contribution was paid late. Waiting for the bank slip." },
  { by: "Aline Uwase", on: "28 October 2026", text: "Member called about a gap on her statement for September. Opened case CS-2026-08812." },
];

export function RecordNotes() {
  return (
    <section aria-labelledby="notes-heading" className="grid gap-24">
      <h3 id="notes-heading" className="text-feature-bold text-primary">
        Notes on Immaculée Mukamana&apos;s record
      </h3>
      <ul className="grid">
        {notes.map((n) => (
          <li key={n.on} className="grid gap-4 border-b border-default py-12 first:pt-0">
            <p className="text-caption-medium text-muted">
              {n.by}, {n.on}
            </p>
            <p className="text-content-regular text-primary">{n.text}</p>
          </li>
        ))}
      </ul>
      <form noValidate className="grid gap-16">
        <Textarea
          label="New note"
          hint="What you did and what happens next. No medical details: they go in the claim file."
          required
          rows={3}
          maxRows={10}
          characterLimit={1000}
          countThreshold={0.9}
          name="note"
        />
        <div className="flex flex-wrap gap-8">
          <Button type="submit">Add note</Button>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
