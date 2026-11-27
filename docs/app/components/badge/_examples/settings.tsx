import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";

export function ContactSettings() {
  return (
    <ul aria-label="Contact details" className="grid w-full divide-y divide-default rounded-lg border border-default bg-surface">
      <li className="grid gap-2 px-16 py-12">
        <p className="text-caption-medium text-secondary">Phone number</p>
        <p className="flex flex-wrap items-center gap-8 text-content-regular text-primary">
          +250 788 123 456{" "}
          <Badge variant="success" showIcon>
            Verified
          </Badge>
        </p>
      </li>
      <li className="flex flex-wrap items-center justify-between gap-8 px-16 py-12">
        <div className="grid gap-2">
          <p className="text-caption-medium text-secondary">Email address</p>
          <p className="flex flex-wrap items-center gap-8 text-content-regular text-primary">
            aline.uwase@example.rw{" "}
            <Badge variant="warning" showIcon>
              Not verified
            </Badge>
          </p>
        </div>
        <Button variant="outline">Verify email</Button>
      </li>
    </ul>
  );
}
