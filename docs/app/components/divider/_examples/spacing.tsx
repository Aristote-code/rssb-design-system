import { Divider } from "@/registry/ui/divider";

export function DividerSpacing() {
  return (
    <div className="text-content-regular text-primary">
      <p>Gross salary</p>
      <Divider className="my-16" />
      <p>Pension contribution, 6%</p>
      <Divider className="my-24" />
      <p className="text-content-bold">Total due</p>
    </div>
  );
}
