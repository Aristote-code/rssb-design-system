import { Button } from "@/registry/ui/button";
import { Select, SelectItem } from "@/registry/ui/select";

export function StatementToolbar() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      <Select size="sm" label="Period" hideNecessity name="period" defaultValue="last-12-months" className="min-w-0 flex-1">
        <SelectItem value="this-month">This month</SelectItem>
        <SelectItem value="last-3-months">Last 3 months</SelectItem>
        <SelectItem value="last-6-months">Last 6 months</SelectItem>
        <SelectItem value="last-12-months">Last 12 months</SelectItem>
        <SelectItem value="2025">2025</SelectItem>
        <SelectItem value="2024">2024</SelectItem>
        <SelectItem value="2023">2023</SelectItem>
        <SelectItem value="2022">2022</SelectItem>
      </Select>
      <Button size="sm" variant="outline" leadingIcon="document-download">
        Download statement
      </Button>
    </div>
  );
}
