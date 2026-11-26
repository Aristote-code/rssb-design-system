import { Button } from "@/registry/ui/button";
import { Select, SelectItem } from "@/registry/ui/select";

export function ContributionsByYear() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      <Select label="Year" hideNecessity placeholder="Select a year" name="year" className="min-w-0 flex-1">
        <SelectItem value="2026">2026</SelectItem>
        <SelectItem value="2025">2025</SelectItem>
        <SelectItem value="2024">2024</SelectItem>
        <SelectItem value="2023">2023</SelectItem>
        <SelectItem value="2022">2022</SelectItem>
        <SelectItem value="2021">2021</SelectItem>
        <SelectItem value="2020">2020</SelectItem>
        <SelectItem value="2019">2019</SelectItem>
      </Select>
      <Button>Show contributions</Button>
    </div>
  );
}
