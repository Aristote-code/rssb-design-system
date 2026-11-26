import { Checkbox } from "@/registry/ui/checkbox";

export function VoluntaryTopUp() {
  return (
    <Checkbox
      name="voluntaryTopUp"
      label="Add a voluntary top-up to my pension"
      description="We take 5% more from your salary each month, on top of your contribution"
    />
  );
}
