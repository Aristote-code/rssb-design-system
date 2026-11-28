"use client";

import { DocumentViewer } from "@/registry/ui/document-viewer";
import { statementPages } from "./statement-pages";

/* French: the toolbar words come from text, from the translation files. */
export function FrenchViewer() {
  return (
    <DocumentViewer
      lang="fr"
      label="Relevé des cotisations de pension 2026"
      pages={statementPages}
      downloadHref="#releve-2026.pdf"
      fileName="releve-rssb-2026.pdf"
      text={{
        previous: "Page précédente",
        next: "Page suivante",
        pageOf: (page, count) => `Page ${page} sur ${count}`,
        page: (page) => `Page ${page}`,
        zoomOut: "Zoom arrière",
        zoomIn: "Zoom avant",
        zoom: "Zoom",
        pages: "Pages",
        thumbnails: "Miniatures des pages",
        print: "Imprimer",
        download: "Télécharger",
        loading: "Chargement du document",
      }}
    />
  );
}
