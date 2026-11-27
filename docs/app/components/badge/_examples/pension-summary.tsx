import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";

export function PensionSummary() {
  return (
    <section aria-labelledby="pension-title" className="grid w-full gap-16 rounded-lg border border-default bg-surface p-24">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h4 id="pension-title" className="text-content-bold text-primary">
          Old-age pension
        </h4>
        <Badge size="md" variant="success" showIcon>
          Approved
        </Badge>
      </div>
      <dl className="grid grid-cols-2 gap-8 text-caption-regular">
        <dt className="text-secondary">Monthly amount</dt>
        <dd className="text-caption-bold text-primary">186,400 RWF</dd>
        <dt className="text-secondary">First payment</dt>
        <dd className="text-primary">1 January 2027</dd>
        <dt className="text-secondary">Paid to</dt>
        <dd className="text-primary">Bank account ending 4821</dd>
      </dl>
      <div className="flex flex-wrap gap-8">
        <Button variant="outline" leadingIcon="document-download">
          Download decision letter
        </Button>
      </div>
    </section>
  );
}
