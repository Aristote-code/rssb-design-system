import { Button } from "@/registry/ui/button";

export default function Ghost() {
  return (
    <div className="flex flex-wrap gap-4">
      <Button variant="ghost">Edit</Button>
      <Button variant="ghost">View details</Button>
    </div>
  );
}
