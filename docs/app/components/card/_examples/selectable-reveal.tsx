import { CardSelectable } from "@/registry/ui/card";
import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function RefundMethod() {
  return (
    <RadioGroup legend="Where should we send your refund?" name="refundMethod" required>
      <CardSelectable>
        <Radio
          value="momo"
          label="Mobile money"
          description="Arrives the same day"
          reveal={<Input label="Mobile money number" hint="For example, 078 812 3456" type="tel" name="refundMomo" autoComplete="tel" required />}
        />
      </CardSelectable>
      <CardSelectable>
        <Radio
          value="bank"
          label="Bank account"
          description="Takes up to 2 working days"
          reveal={<Input label="Account number" hint="The account must be in your name" name="refundAccount" inputMode="numeric" spellCheck={false} required />}
        />
      </CardSelectable>
    </RadioGroup>
  );
}
