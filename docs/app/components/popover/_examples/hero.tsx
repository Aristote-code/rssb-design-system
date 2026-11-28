import { Button } from "@/registry/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { Select, SelectItem } from "@/registry/ui/select";

export function FilterClaims() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="filter">
          Filter
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Filter claims"
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Cancel
              </Button>
            </PopoverClose>
            <PopoverClose>
              <Button size="sm">Apply</Button>
            </PopoverClose>
          </>
        }
      >
        <Select label="Status" hideNecessity defaultValue="all" size="sm">
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="review">In review</SelectItem>
          <SelectItem value="approved">Approved</SelectItem>
          <SelectItem value="rejected">Rejected</SelectItem>
        </Select>
      </PopoverContent>
    </Popover>
  );
}
