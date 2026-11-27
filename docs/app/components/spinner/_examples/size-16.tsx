import { Spinner } from "@/registry/ui/spinner";

export function StatementRow() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-16">
      <p className="text-caption-regular text-primary">Statement for 2024</p>
      <Spinner size={16} label="Preparing statement" />
    </div>
  );
}
