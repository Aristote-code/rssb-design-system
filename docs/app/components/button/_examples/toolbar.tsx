import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export default function Toolbar() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-16">
      <h4 className="text-content-bold text-primary">Employees</h4>
      <div className="flex flex-wrap gap-8">
        <Button iconOnly variant="outline" aria-label="Search employees">
          <Icon name="search-normal" />
        </Button>
        <Button iconOnly variant="outline" aria-label="Filter employees">
          <Icon name="filter" />
        </Button>
        <Button iconOnly variant="outline" aria-label="Export employee list">
          <Icon name="export" />
        </Button>
        <Button leadingIcon="user-add">Add employee</Button>
      </div>
    </div>
  );
}
