import { Divider } from "@/registry/ui/divider";

export function VerticalDivider() {
  return (
    <div className="flex items-stretch gap-16 text-content-regular text-primary">
      <p>48 employees</p>
      <Divider orientation="vertical" />
      <p>RWF 4,812,600 due</p>
      <Divider orientation="vertical" />
      <p>Due 15 Dec</p>
    </div>
  );
}
