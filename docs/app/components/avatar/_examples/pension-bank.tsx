import { Avatar } from "@/registry/ui/avatar";

export function PensionPaidTo() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="lg" kind="organisation" name="Inzira Bank" decorative />
      <div className="flex min-w-0 flex-col">
        <span className="text-caption-regular text-secondary">Your pension is paid to</span>
        <span className="text-content-accent text-primary">Inzira Bank, account ending 4471</span>
      </div>
    </div>
  );
}
