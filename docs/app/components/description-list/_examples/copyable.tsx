import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function BankAccount() {
  return (
    <DescriptionList aria-label="Payment account">
      <DescriptionItem label="Bank">Bank of Kigali</DescriptionItem>
      <DescriptionItem label="Account number" copyable copyValue="401240023545">
        4012 4002 3545
      </DescriptionItem>
      <DescriptionItem label="Account name">Uwimana Claudine</DescriptionItem>
    </DescriptionList>
  );
}
