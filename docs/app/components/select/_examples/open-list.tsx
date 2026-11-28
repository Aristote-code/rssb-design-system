import { Select, SelectItem } from "@/registry/ui/select";
import { DISTRICTS } from "./places";

export function DistrictOpenList() {
  return (
    <Select label="District" hint="Where you live now" required placeholder="Select a district" name="district" autoComplete="address-level2" defaultValue="Huye">
      {DISTRICTS.map((d) => (
        <SelectItem key={d} value={d}>
          {d}
        </SelectItem>
      ))}
    </Select>
  );
}
