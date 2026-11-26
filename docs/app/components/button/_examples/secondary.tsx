import { Button } from "@/registry/ui/button";

export default function Secondary() {
  return (
    <div className="flex flex-wrap gap-8">
      <Button variant="secondary">Save draft</Button>
      <Button>Submit claim</Button>
    </div>
  );
}
