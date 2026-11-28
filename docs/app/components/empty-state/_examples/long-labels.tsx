import { CouldNotLoadIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { EmptyState } from "@/registry/ui/empty-state";

export function StatementsFailedInFrench() {
  return (
    <Card as="section" lang="fr">
      <CardHeader>
        <CardTitle as="h2">Relevés de cotisations</CardTitle>
      </CardHeader>
      <EmptyState media={<CouldNotLoadIllustration />}
        size="sm"
        variant="error"
        titleAs="h3"
        title="Les relevés de cotisations n'ont pas pu être chargés"
        description="Vérifiez votre connexion, puis réessayez. Si le problème persiste, contactez le service d'assistance de la RSSB."
        actions={
          <>
            <Button asChild variant="tertiary">
              <a href="#support">Contacter l'assistance de la RSSB</a>
            </Button>
            <Button leadingIcon="refresh">Réessayer le chargement</Button>
          </>
        }
      />
    </Card>
  );
}
