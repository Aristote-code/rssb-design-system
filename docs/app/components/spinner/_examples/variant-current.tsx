import { Spinner } from "@/registry/ui/spinner";

export function CheckingNationalId() {
  return (
    <div className="grid gap-4 rounded-lg border border-info bg-info-subtle p-16 text-info">
      <p className="text-caption-bold">National ID</p>
      <Spinner variant="current" size={16} label="Checking your national ID with NIDA" />
    </div>
  );
}
