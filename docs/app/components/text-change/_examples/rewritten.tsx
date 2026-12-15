import { TextChange } from "@/registry/ui/text-change";

/* A phrase rewritten: the changed words and the spaces between them are one mark, not one per word. */
export function RewrittenNote() {
  return (
    <TextChange
      before="Receipts match the hospital report. Ask for the original receipt if the amount is questioned."
      after="Receipts match the hospital report. The member sent the original receipt on 3 December."
    />
  );
}
