import { Button } from "@/registry/ui/button";
import { StatCard } from "@/registry/ui/stat-card";

export function DeclarationsBanner() {
  return (
    <StatCard
      variant="banner"
      icon="people"
      label="Employees not declared for November"
      value="14"
      description="Declare them by 15 December 2026 to avoid a late penalty"
      action={
        <>
          <Button variant="secondary">See the list</Button>
          <Button variant="primary">Declare employees</Button>
        </>
      }
    />
  );
}
