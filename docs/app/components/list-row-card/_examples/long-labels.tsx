import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { ListRowCard } from "@/registry/ui/list-row-card";

export function LongLabels() {
  return (
    <ListRowCard
      lang="fr"
      icon="bank"
      title="Banque Populaire du Rwanda, agence de Nyabugogo"
      description="Compte se terminant par 4821 · Uwase Mutoni Claudine"
      badge={<Badge variant="success">Compte par défaut</Badge>}
      action={
        <Button variant="tertiary" size="sm" aria-label="Modifier Banque Populaire du Rwanda">
          Modifier
        </Button>
      }
    />
  );
}
