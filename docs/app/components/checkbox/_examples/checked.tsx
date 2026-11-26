import { Checkbox } from "@/registry/ui/checkbox";

export function SmsReceipts() {
  // A preference in a settings form with a Save button may start ticked. A question or consent never does.
  return <Checkbox name="smsReceipts" label="Send me an SMS when my contribution is received" defaultChecked />;
}
