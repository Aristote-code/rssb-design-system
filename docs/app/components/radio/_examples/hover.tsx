import { Radio, RadioGroup } from "@/registry/ui/radio";

export function ReminderTiming() {
  return (
    <RadioGroup legend="When should we remind you to pay?" name="reminderTiming" defaultValue="before" required>
      <Radio value="before" label="3 days before the due date" />
      <Radio value="on" label="On the due date" />
    </RadioGroup>
  );
}
