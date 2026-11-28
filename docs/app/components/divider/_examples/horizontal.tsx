import { Divider } from "@/registry/ui/divider";

export function HorizontalDivider() {
  return (
    <div className="grid gap-16 text-content-regular text-primary">
      <p>Pension contributions</p>
      <Divider />
      <p>Medical insurance</p>
    </div>
  );
}
