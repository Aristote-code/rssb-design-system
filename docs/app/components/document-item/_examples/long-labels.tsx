"use client";

import { DocumentItem } from "@/registry/ui/document-item";

export function DocumentInFrench() {
  return (
    <DocumentItem
      lang="fr"
      name="certificat-medical-incapacite-permanente-accident-du-travail-2026.pdf"
      fileSize="PDF, 4,8 Mo"
      date="12 nov. 2026"
      status="to-review"
      onView={() => {}}
      text={{
        view: "Examiner",
        status: { "to-review": "À examiner", reviewed: "Examiné", rejected: "Refusé" },
        download: (name) => `Télécharger ${name}`,
        remove: (name) => `Supprimer ${name}`,
      }}
    />
  );
}
