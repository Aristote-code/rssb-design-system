import { Select, SelectItem } from "@/registry/ui/select";
import { DISTRICTS } from "./places";

export function NearestBranch() {
  return (
    <Select
      label="RSSB branch"
      hint="Where you will collect your membership card"
      required
      placeholder="Select a branch"
      name="branch"
      leadingIcon="location"
    >
      {DISTRICTS.map((d) => (
        <SelectItem key={d} value={d}>
          {`${d} branch`}
        </SelectItem>
      ))}
    </Select>
  );
}
