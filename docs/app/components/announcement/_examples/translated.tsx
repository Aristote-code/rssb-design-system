"use client";

import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";
import { ClaimFiltersDemo, StatementPdfDemo } from "./demos";

export function WhatsNewFrench() {
  return (
    <Announcement
      release="2026-12"
      lang="fr"
      labels={{
        next: "Suivant",
        back: "Retour",
        done: "Compris",
        play: "Lire",
        pause: "Pause",
        close: "Fermer",
        stepOf: (step, total) => `${step} sur ${total}`,
        stepAnnouncement: (step, total, title) => `Étape ${step} sur ${total} : ${title}`,
      }}
      trigger={
        <Button variant="outline" lang="fr">
          Nouveautés
        </Button>
      }
      steps={[
        {
          id: "claim-filters",
          title: "Filtrez vos demandes par statut",
          description: "Retrouvez en un geste les demandes de remboursement approuvées, en attente ou refusées, au-dessus de la liste.",
          media: <ClaimFiltersDemo />,
          action: { label: "Ouvrir mes demandes", href: "#claims" },
        },
        {
          id: "statement-pdf",
          title: "Téléchargez vos relevés en PDF",
          description: "Gardez une copie du relevé de cotisations de n'importe quel mois pour vos dossiers ou votre banque.",
          media: <StatementPdfDemo />,
        },
      ]}
    />
  );
}
