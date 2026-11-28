import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";

/* icon: a bulk icon in a 40 shell at the start; the radio moves to the end of the card. */
export function PensionAccount() {
  return (
    <RadioGroup legend="Where should we pay your pension?" hint="The account must be in your name" name="pensionAccount" required>
      <CardSelectable icon="bank">
        <Radio value="bk-4521" label="Bank of Kigali, account ending 4521" description="Current account, used for your last 12 payments" />
      </CardSelectable>
      <CardSelectable icon="bank">
        <Radio value="equity-0087" label="Equity Bank, account ending 0087" description="Savings account, added on 3 March 2026" />
      </CardSelectable>
      <CardSelectable icon="wallet-money">
        <Radio value="momo" label="MTN Mobile Money, 078 812 3456" description="Paid the same day, up to RWF 2,000,000 a month" />
      </CardSelectable>
    </RadioGroup>
  );
}
