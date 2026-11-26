import { Select, SelectItem } from "@/registry/ui/select";

export function BenefitClaimed() {
  return (
    <Select label="Benefit you are claiming" required placeholder="Select a benefit" name="benefit" defaultValue="occupational-hazards">
      <SelectItem value="old-age-pension">Old-age pension: a monthly payment when you retire</SelectItem>
      <SelectItem value="old-age-grant">Old-age grant: one payment when you retire</SelectItem>
      <SelectItem value="invalidity">Invalidity pension: after an illness or injury not caused by work</SelectItem>
      <SelectItem value="survivors">Survivors' pension: for the family of a member who died</SelectItem>
      <SelectItem value="occupational-hazards">Occupational hazards: compensation for an injury or illness caused by work</SelectItem>
      <SelectItem value="maternity">Maternity leave benefit: pay while you are on maternity leave</SelectItem>
      <SelectItem value="funeral">Funeral grant: help with the cost of a member's funeral</SelectItem>
      <SelectItem value="medical-refund">Medical refund: costs you paid at a health facility</SelectItem>
    </Select>
  );
}
