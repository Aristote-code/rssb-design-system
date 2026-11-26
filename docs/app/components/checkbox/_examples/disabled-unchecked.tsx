import { Checkbox } from "@/registry/ui/checkbox";

export function SmsUnavailable() {
  return (
    <Checkbox
      name="smsReminders"
      label="Send me an SMS before each contribution is due"
      description="Add a phone number to your profile to get SMS"
      disabled
    />
  );
}
