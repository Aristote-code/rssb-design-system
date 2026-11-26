import { Button } from "@/registry/ui/button";

export default function EmptyState() {
  return (
    <div className="flex w-full flex-col items-center gap-16 text-center">
      <h4 className="text-content-bold text-primary">No employees yet</h4>
      <p className="text-content-regular text-secondary">
        Add the people you employ so you can declare their salaries and pay contributions.
      </p>
      <Button leadingIcon="user-add">Add your first employee</Button>
    </div>
  );
}
