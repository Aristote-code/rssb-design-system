"use client";

import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

export function TrailsInThreeLanguages() {
  return (
    <div className="grid gap-16">
      <Breadcrumbs lang="fr" text={{ navigation: "Fil d'Ariane", moreLevels: (count) => `Afficher ${count} niveaux de plus` }}>
        <BreadcrumbItem href="#demandes">Demandes de remboursement</BreadcrumbItem>
        <BreadcrumbItem href="#demandes/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
        <BreadcrumbItem>Pièces justificatives</BreadcrumbItem>
      </Breadcrumbs>
      <Breadcrumbs lang="rw" text={{ navigation: "Inzira y'imisanzu", moreLevels: (count) => `Erekana izindi ntambwe ${count}` }}>
        <BreadcrumbItem href="#imisanzu">Imisanzu</BreadcrumbItem>
        <BreadcrumbItem>Imenyekanisha ry&apos;Ugushyingo</BreadcrumbItem>
      </Breadcrumbs>
    </div>
  );
}
