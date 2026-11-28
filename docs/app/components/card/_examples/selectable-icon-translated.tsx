import { CardSelectable } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";

/* Kinyarwanda runs longer than English: the label and description wrap; the shell and the radio stay level with the first line. */
export function PensionAccountKinyarwanda() {
  return (
    <div lang="rw">
      <RadioGroup legend="Ni hehe twakwishyurira pansiyo yawe?" hint="Konti igomba kuba iri mu izina ryawe" name="pensionAccountRw" required>
        <CardSelectable icon="bank">
          <Radio value="bk" label="Banki ya Kigali, konti irangirwa na 4521" description="Konti isanzwe, yakoreshejwe mu kwishyura amezi 12 ashize" />
        </CardSelectable>
        <CardSelectable icon="wallet-money">
          <Radio value="momo" label="MTN Mobile Money, 078 812 3456" description="Wishyurwa uwo munsi, kugeza ku mafaranga 2,000,000 ku kwezi" />
        </CardSelectable>
      </RadioGroup>
    </div>
  );
}
