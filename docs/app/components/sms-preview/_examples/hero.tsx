import { SmsPreview } from "@/registry/ui/sms-preview";
import { SMS } from "./messages";

/* The payment message, as Android and iOS show it, with its count. */
export function PaymentSms() {
  return <SmsPreview messages={[SMS.paymentSent]} time="Today 14:02" clock="14:02" />;
}
