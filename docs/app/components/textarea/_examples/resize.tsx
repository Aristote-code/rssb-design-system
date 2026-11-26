import { Textarea } from "@/registry/ui/textarea";

export function WitnessStatement() {
  return (
    <Textarea
      label="What the witness saw"
      hint="Write it in the witness's own words"
      name="witnessStatement"
      defaultValue={
        "I was working at the next machine. Mr Habimana was cleaning the press when it started without warning.\n\nHe shouted and I pressed the emergency stop. His right hand was caught for a few seconds."
      }
    />
  );
}
