import type { Metadata } from "next";
import { SmsPreview } from "@/registry/ui/sms-preview";
import { SMS } from "../_examples/messages";

/** Test fixture (not in the nav, not indexed): both looks, each look alone, a curly quote, too long, a split GSM message. */
export const metadata: Metadata = { title: "Text message preview fixtures", robots: { index: false } };

export default function SmsPreviewFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 px-16 py-24">
      <h1>Text message preview fixtures</h1>
      <div data-case="both">
        <SmsPreview messages={[SMS.paymentSent]} />
      </div>
      <div data-case="android">
        <SmsPreview platform="android" messages={[SMS.paymentSent]} />
      </div>
      <div data-case="ios">
        <SmsPreview platform="ios" messages={[SMS.paymentSent]} />
      </div>
      <div data-case="ucs2">
        <SmsPreview platform="android" messages={["RSSB: Your child’s certificate is missing."]} />
      </div>
      <div data-case="split">
        <SmsPreview platform="android" messages={["RSSB: " + "a".repeat(160)]} />
      </div>
      <div data-case="extended">
        <SmsPreview platform="android" messages={["RSSB: [ref] ~ 5 €"]} />
      </div>
      <div data-case="over">
        <SmsPreview platform="android" maxParts={1} messages={["RSSB: " + "b".repeat(200)]} />
      </div>
    </main>
  );
}
