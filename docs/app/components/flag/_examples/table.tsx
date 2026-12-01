import { DescriptionList, DescriptionItem } from "@/registry/ui/description-list";
import { Flag } from "@/registry/ui/flag";

/* A country shown in a record: 16 beside caption-size text, the name always written. */
export function CountryInRecord() {
  return (
    <DescriptionList>
      <DescriptionItem label="Country of residence">
        <span className="inline-flex items-center gap-8">
          <Flag code="BE" size={16} />
          Belgium
        </span>
      </DescriptionItem>
      <DescriptionItem label="Nationality">
        <span className="inline-flex items-center gap-8">
          <Flag code="RW" size={16} />
          Rwandan
        </span>
      </DescriptionItem>
    </DescriptionList>
  );
}
