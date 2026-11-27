import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

export function EmployeesPage() {
  return (
    <section aria-labelledby="employees-title" className="grid gap-24">
      <div className="flex flex-wrap items-center justify-between gap-16">
        <h4 id="employees-title" className="text-feature-bold text-primary">
          Employees
        </h4>
        <Button leadingIcon="add">Add employee</Button>
      </div>
      <Input label="Filter by name" leadingIcon="search-normal" hideNecessity name="name" />
      <SkeletonGroup label="Loading employees" className="grid gap-16">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-12">
            <Skeleton shape="circle" className="size-avatar-40" />
            <div className="grid min-w-0 flex-1">
              <Skeleton textStyle="content-regular" className="w-1/2" />
              <Skeleton textStyle="caption-regular" className="w-1/3" />
            </div>
          </div>
        ))}
      </SkeletonGroup>
    </section>
  );
}
