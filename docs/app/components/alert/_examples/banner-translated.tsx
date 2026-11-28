"use client";

import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function TranslatedBanners() {
  return (
    <div className="grid gap-16">
      <Alert
        lang="rw"
        layout="banner"
        variant="warning"
        title="Imirimo yo kuvugurura sisitemu ku wa Gatandatu tariki 6 Ukuboza"
        text={{ warning: "Iburira", dismiss: "Funga" }}
        onDismiss={() => {}}
        actions={
          <Button variant="outline" size="sm">
            Menya byinshi
          </Button>
        }
      >
        Serivisi zo kuri murandasi ntizizaboneka kuva saa yine z&apos;ijoro kugeza saa munani z&apos;ijoro.
      </Alert>
      <Alert
        lang="fr"
        layout="banner"
        variant="warning"
        title="Maintenance planifiée le samedi 6 décembre"
        text={{ warning: "Avertissement", dismiss: "Fermer" }}
        onDismiss={() => {}}
        actions={
          <Button variant="outline" size="sm">
            En savoir plus
          </Button>
        }
      >
        Les services en ligne seront indisponibles de 22 h à 2 h du matin.
      </Alert>
    </div>
  );
}
