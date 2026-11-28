import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

export function DependantHelp() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="link" size="sm" leadingIcon="info-circle">
          Who counts as a dependant?
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Dependants" description="People your benefits also cover.">
        <p className="text-secondary">
          Your spouse and your children under 21, or under 25 while in school.{" "}
          <a href="#dependants" className="text-link underline hover:text-link-hover focus-visible:focus-ring">
            Read the full rules
          </a>
        </p>
      </PopoverContent>
    </Popover>
  );
}
