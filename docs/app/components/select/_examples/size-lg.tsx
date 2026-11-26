import { Button } from "@/registry/ui/button";
import { Select, SelectItem } from "@/registry/ui/select";
import { DISTRICTS } from "./places";

export function FindBranch() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      <Select size="lg" label="District" hideNecessity placeholder="Select a district" name="district" autoComplete="address-level2" className="min-w-0 flex-1">
        {DISTRICTS.map((d) => (
          <SelectItem key={d} value={d}>
            {d}
          </SelectItem>
        ))}
      </Select>
      <Button size="lg">Find branches</Button>
    </div>
  );
}
