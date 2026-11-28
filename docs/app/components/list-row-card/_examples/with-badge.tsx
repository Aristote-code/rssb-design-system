import { Badge } from "@/registry/ui/badge";
import { ListRowCard } from "@/registry/ui/list-row-card";

export function WithBadge() {
  return (
    <ListRowCard
      icon="bank"
      title="I&M Bank Rwanda"
      description="Account ending 7710 · Uwase Mutoni"
      badge={
        <Badge variant="warning" showDot>
          Pending verification
        </Badge>
      }
    />
  );
}
