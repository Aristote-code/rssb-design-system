"use client";

import { Button } from "@/registry/ui/button";
import { ToastProvider, useToast } from "@/registry/ui/toast";

function Save() {
  const { toast } = useToast();
  return (
    <Button
      variant="outline"
      lang="fr"
      onClick={() => toast({ variant: "success", title: "Coordonnées bancaires enregistrées", description: "Les pensions seront versées sur le compte se terminant par 4821." })}
    >
      Enregistrer
    </Button>
  );
}

/* The words of the region come from the translation files too. */
export function FrenchToast() {
  return (
    <ToastProvider text={{ success: "Succès", dismiss: "Fermer", region: "Notifications" }}>
      <Save />
    </ToastProvider>
  );
}
