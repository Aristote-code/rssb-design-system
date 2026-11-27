import { Spinner } from "@/registry/ui/spinner";

export function SearchingMembers() {
  return (
    <div className="flex items-center gap-8">
      <Spinner size={16} showLabel={false} label="Searching" />
      <p className="text-caption-regular text-secondary">Searching members named “Mukamana”</p>
    </div>
  );
}
