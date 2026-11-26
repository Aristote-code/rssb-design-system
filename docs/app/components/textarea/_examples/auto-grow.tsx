import { Textarea } from "@/registry/ui/textarea";

export function HowItHappened() {
  return (
    <Textarea
      label="How the accident happened"
      hint="Start a new line for each step"
      required
      rows={3}
      maxRows={8}
      name="howItHappened"
      defaultValue={"I climbed the ladder to reach the top shelf.\nThe ladder moved on the wet floor."}
    />
  );
}
