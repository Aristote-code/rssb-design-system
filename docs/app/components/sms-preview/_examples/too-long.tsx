import { SmsPreview } from "@/registry/ui/sms-preview";

/* Past the product's limit (maxParts, 2 by default) the count turns to the warning tone. */
export function TooLong() {
  return (
    <SmsPreview
      messages={[
        "RSSB: Dear member, we would like to inform you that your monthly pension payment for the month of November 2026 has been processed and sent to the bank account registered in your name. Depending on your bank, it may take up to two working days to appear. For any questions about this payment or your pension in general, please call our free short code 4044 or visit our offices.",
      ]}
    />
  );
}
