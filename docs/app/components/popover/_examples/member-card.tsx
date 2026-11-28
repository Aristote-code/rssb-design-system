import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

export function EmployerContact() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="link" size="sm">
          Inyange Industries Ltd
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Inyange Industries Ltd" description="Employer number 10023418">
        <dl className="grid gap-8">
          <div className="grid gap-2">
            <dt className="text-secondary">Contact</dt>
            <dd>Mukamana Grace, HR officer</dd>
          </div>
          <div className="grid gap-2">
            <dt className="text-secondary">Phone</dt>
            <dd>
              <a href="tel:+250788123456" className="text-link underline hover:text-link-hover focus-visible:focus-ring">
                0788 123 456
              </a>
            </dd>
          </div>
        </dl>
      </PopoverContent>
    </Popover>
  );
}
