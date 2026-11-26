import { Button } from "@/registry/ui/button";

export default function Outline() {
  return (
    <div className="flex flex-wrap gap-8">
      <Button variant="outline">Back</Button>
      <Button>Continue</Button>
    </div>
  );
}
