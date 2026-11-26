import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function RefundDestination() {
  return (
    <RadioGroup legend="Where should we send your refund?" name="refundDestination" required>
      <Radio
        value="momo"
        label="Mobile money"
        reveal={<Input label="Mobile money number" hint="For example, 0788 123 456" type="tel" name="refundMomoNumber" autoComplete="tel" required />}
      />
      <Radio
        value="bank"
        label="Bank account"
        reveal={<Input label="Account number" hint="The account must be in your name" name="refundAccount" inputMode="numeric" spellCheck={false} required />}
      />
    </RadioGroup>
  );
}
