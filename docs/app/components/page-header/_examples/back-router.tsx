import NextLink from "next/link";
import { PageHeader } from "@/registry/ui/page-header";

export function ClaimDetailHeader() {
  return (
    <PageHeader
      titleAs="h2"
      backHref="#claims"
      backAs={NextLink}
      backLabel="Claims"
      title="CLM-2026-0142"
      description="Maternity leave, submitted on 3 November 2026."
    />
  );
}
