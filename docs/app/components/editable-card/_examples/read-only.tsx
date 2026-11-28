import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";

/* readOnly: no Edit Button; the description says why the details cannot change here. */
export function IdentityReadOnly() {
  return (
    <EditableCard
      title="Identity"
      description="From the national population register. To correct it, visit an NIDA office."
      readOnly
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Full name">Uwase Aline</DescriptionItem>
          <DescriptionItem label="National ID number">1 1995 8 0023450 0 22</DescriptionItem>
          <DescriptionItem label="Date of birth" date="1995-03-27" />
        </DescriptionList>
      }
    >
      {null}
    </EditableCard>
  );
}
