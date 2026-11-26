import { Select, SelectItem } from "@/registry/ui/select";

export function ReasonForLeaving() {
  return (
    <Select label="Reason the employee left" required placeholder="Select a reason" name="exitReason">
      <SelectItem value="resigned">Resigned</SelectItem>
      <SelectItem value="contract-ended">Contract ended</SelectItem>
      <SelectItem value="dismissed">Dismissed</SelectItem>
      <SelectItem value="redundancy">Made redundant</SelectItem>
      <SelectItem value="retired">Retired</SelectItem>
      <SelectItem value="ill-health">Left for ill health</SelectItem>
      <SelectItem value="died">Died</SelectItem>
      <SelectItem value="employer-closed">The business closed</SelectItem>
    </Select>
  );
}
