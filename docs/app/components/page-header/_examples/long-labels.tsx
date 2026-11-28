import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";

export function TranslatedHeaders() {
  return (
    <div className="flex flex-col gap-32">
      <PageHeader titleAs="h2"
        lang="fr"
        backHref="#demandes"
        backLabel="Retour aux demandes de pension"
        title="Demande de pension de survivant pour les ayants droit"
        description="Vérifiez les informations du membre décédé, puis choisissez la part de chaque ayant droit."
        actions={
          <>
            <Button variant="outline">Enregistrer le brouillon</Button>
            <Button>Envoyer la demande</Button>
          </>
        }
      />
      <PageHeader titleAs="h2"
        lang="rw"
        avatar={<Avatar size="xl" name="Habimana Jean Bosco" decorative />}
        title="Habimana Jean Bosco"
        badge={<Badge size="md" variant="warning" showIcon>Bisaba guhindurwa</Badge>}
        meta={["Nimero ya RSSB 11998800234", "Pansiyo y'izabukuru"]}
      />
    </div>
  );
}
