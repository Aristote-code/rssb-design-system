import { Button } from "@/registry/ui/button";

export default function DestructiveConfirm() {
  return (
    <div className="flex flex-wrap justify-end gap-8">
      <Button variant="outline">Keep claim</Button>
      <Button variant="destructive-confirm">Delete claim</Button>
    </div>
  );
}
