import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip } from "@/registry/ui/tooltip";

export function FrenchTooltip() {
  return (
    <div lang="fr">
      <Tooltip content="Télécharger le relevé de cotisations" lang="fr">
        <Button variant="outline" iconOnly aria-label="Télécharger le relevé de cotisations">
          <Icon name="document-download" />
        </Button>
      </Tooltip>
    </div>
  );
}
