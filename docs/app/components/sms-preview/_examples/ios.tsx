import { SmsPreview } from "@/registry/ui/sms-preview";
import { SMS } from "./messages";

/* One look only: platform="ios". */
export function IosOnly() {
  return <SmsPreview platform="ios" messages={[SMS.survivorNotice]} time="Tuesday 20:21" clock="20:21" />;
}
