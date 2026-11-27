import { Avatar } from "@/registry/ui/avatar";

export function MemberProfileHeader() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="xl" name="Uwimana Marie Claire" decorative />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <h3 className="text-feature-bold text-primary">Uwimana Marie Claire</h3>
        <p className="text-caption-regular text-secondary">Member number RSSB 1029 4471 · Registered 3 February 2009</p>
      </div>
    </div>
  );
}
