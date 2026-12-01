import { SmsPreview } from "@/registry/ui/sms-preview";
import { SMS } from "./messages";

/* One look only: platform="android". */
export function AndroidOnly() {
  return <SmsPreview platform="android" messages={[SMS.applicationReceived]} />;
}
