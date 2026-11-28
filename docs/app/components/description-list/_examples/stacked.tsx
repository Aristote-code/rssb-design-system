import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function ContactDetails() {
  return (
    <DescriptionList aria-label="Contact details">
      <DescriptionItem label="Phone number">0788 234 310</DescriptionItem>
      <DescriptionItem label="Email">eliane.kamikazi@example.rw</DescriptionItem>
      <DescriptionItem label="Address">KG 11 Ave, Gasabo, Kigali</DescriptionItem>
    </DescriptionList>
  );
}
