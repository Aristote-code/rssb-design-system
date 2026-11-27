import { Badge } from "@/registry/ui/badge";

export function ClaimHeader() {
  return (
    <header className="grid gap-8">
      <div className="flex flex-wrap items-center gap-12">
        <h4 className="text-feature-bold text-primary">Maternity leave claim</h4>
        <Badge size="md" variant="primary" showIcon>
          In review
        </Badge>
      </div>
      <p className="text-caption-regular text-secondary">Claim CLM-2026-004812 · Submitted on 18 November 2026</p>
    </header>
  );
}
