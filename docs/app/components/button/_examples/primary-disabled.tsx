import { Button } from "@/registry/ui/button";

export default function PrimaryDisabled() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Button disabled aria-describedby="primary-disabled-reason">
        Pay contribution
      </Button>
      <p id="primary-disabled-reason" className="text-caption-regular text-muted">
        Payments for December open on 1 January.
      </p>
    </div>
  );
}
