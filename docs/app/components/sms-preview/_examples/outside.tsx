import { SmsPreview } from "@/registry/ui/sms-preview";

/* One curly quote turns 160 characters per message into 70: the count names it. */
export function CurlyQuote() {
  return <SmsPreview messages={["RSSB: Aline, your child’s birth certificate is missing from claim ML2611A118. Add it by 15 Dec on www.rssb.rw or call 4044."]} />;
}
