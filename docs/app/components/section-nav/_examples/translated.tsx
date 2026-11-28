import { SectionNav } from "@/registry/ui/section-nav";

export function TranslatedRails() {
  return (
    <div className="flex flex-wrap gap-24">
      <SectionNav
        layout="vertical"
        title="Ibice by'idosiye"
        lang="rw"
        current="rw-umunyamuryango"
        items={[
          { id: "rw-incamake", label: "Incamake" },
          { id: "rw-umunyamuryango", label: "Umunyamuryango" },
          { id: "rw-raporo", label: "Raporo z'abaganga" },
          { id: "rw-icyemezo", label: "Icyemezo" },
        ]}
        className="w-sidenav-width"
      />
      <SectionNav
        layout="vertical"
        title="Sections du dossier"
        lang="fr"
        current="fr-rapports"
        items={[
          { id: "fr-resume", label: "Résumé" },
          { id: "fr-membre", label: "Membre" },
          { id: "fr-rapports", label: "Rapports médicaux et certificats d'incapacité" },
          { id: "fr-decision", label: "Décision" },
        ]}
        className="w-sidenav-width"
      />
    </div>
  );
}
