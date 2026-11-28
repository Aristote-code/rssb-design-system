"use client";

import { Alert } from "@/registry/ui/alert";

export function TranslatedAlerts() {
  return (
    <div className="grid gap-16">
      <Alert
        lang="fr"
        variant="warning"
        title="Cotisation de novembre à payer dans 3 jours"
        text={{ warning: "Avertissement", dismiss: "Fermer" }}
        onDismiss={() => {}}
      >
        Payez 45 000 RWF avant le 15 décembre pour éviter une pénalité.
      </Alert>
      <Alert lang="rw" variant="error" title="Kwishyura byanze" text={{ error: "Ikosa" }}>
        Banki yawe yanze kwishyura. Nta mafaranga yakuweho.
      </Alert>
    </div>
  );
}
