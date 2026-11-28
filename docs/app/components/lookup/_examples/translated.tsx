"use client";

import { Button } from "@/registry/ui/button";
import { Lookup, LookupResult } from "@/registry/ui/lookup";

/* French: longer words in the Button and the Badge. */
export function Translated() {
  return (
    <div lang="fr">
      <Lookup
        label="Numéro d'identité nationale ou numéro RSSB"
        defaultValue="1199580023450022"
        text={{ submit: "Rechercher", loading: (q) => `Recherche de ${q}` }}
        onLookup={() => {}}
      >
        <LookupResult
          status="eligible"
          name="Iradukunda Aline"
          meta="Numéro RSSB 10498802D"
          text={{ eligible: "Couverte" }}
          eligibility={{ title: "Assurance maladie active", description: "Couverte jusqu'au 31 décembre 2026." }}
          actions={<Button leadingIcon="tick-circle">Confirmer la visite</Button>}
        />
      </Lookup>
    </div>
  );
}
