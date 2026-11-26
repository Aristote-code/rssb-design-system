import { Select, SelectItem } from "@/registry/ui/select";
import { DISTRICTS } from "./places";

export function DistrictFilled() {
  return (
    <Select label="District" required placeholder="Select a district" name="district" autoComplete="address-level2" defaultValue="Huye">
      {DISTRICTS.map((d) => (
        <SelectItem key={d} value={d}>
          {d}
        </SelectItem>
      ))}
    </Select>
  );
}
