import { Button } from "@/registry/ui/button";
import { Textarea } from "@/registry/ui/textarea";

/* The appeal as it looks after Send appeal with a reason that is too long: nothing was cut, the
   count says by how much, and the error above the box says what to do. */
const reason =
  "I am appealing the decision to refuse my invalidity pension. The medical board met on 3 October 2026 and said my disability is 25 per cent. " +
  "My own doctor at King Faisal Hospital assessed it at 40 per cent in August, after the second operation on my spine, and the board did not see that report. " +
  "I cannot stand for more than an hour, so I cannot go back to my work as a mason. I have attached the August report, the operation notes and a letter from my employer saying my job has ended. " +
  "I ask that the board looks at my case again with these documents.";

export function AppealAgainstDecision() {
  return (
    <form noValidate className="grid gap-24">
      <div className="grid gap-4">
        <p className="text-caption-medium text-secondary">Decision you are appealing</p>
        <p className="text-content-regular text-primary">Invalidity pension refused, 10 October 2026</p>
      </div>
      <Textarea
        label="Reason for your appeal"
        hint="Say why you think the decision is wrong and what you want RSSB to look at again"
        required
        characterLimit={500}
        rows={6}
        name="appealReason"
        defaultValue={reason}
        error="Reason for your appeal must be 500 characters or less"
      />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Send appeal</Button>
        <Button type="button" variant="outline">
          Save and finish later
        </Button>
      </div>
    </form>
  );
}
