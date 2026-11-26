import { Select, SelectItem } from "@/registry/ui/select";

export function ReasonForLeavingError() {
  return (
    <Select
      label="Reason the employee left"
      hint="As written in the termination letter"
      required
      placeholder="Select a reason"
      name="exitReason"
      error="Select why the employee left"
    >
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
