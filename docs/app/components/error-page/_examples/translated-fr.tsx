import { Button } from "@/registry/ui/button";
import { ErrorPage } from "@/registry/ui/error-page";

/* French: a server error. */
export function TranslatedFrench() {
  return (
    <div lang="fr">
      <ErrorPage
        titleAs="h2"
        kind="server-error"
        code="Erreur 500"
        title="Un problème est survenu de notre côté"
        description="Nous n'avons pas pu charger cette page. Vos informations sont en sécurité. Réessayez dans quelques minutes."
        reference="7F3A-21C9"
        text={{ reference: "Référence" }}
        actions={
          <>
            <Button variant="outline" leadingIcon="home">Aller au tableau de bord</Button>
            <Button leadingIcon="refresh">Réessayer</Button>
          </>
        }
      />
    </div>
  );
}
