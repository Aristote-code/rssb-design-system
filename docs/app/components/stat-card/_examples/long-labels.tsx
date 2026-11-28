import { StatCard } from "@/registry/ui/stat-card";

export function TranslatedFigures() {
  return (
    <ul className="m-0 grid list-none gap-16 p-0">
      <li className="grid" lang="fr">
        <StatCard
          icon="document-text"
          label="Demandes de pension en attente de vérification"
          value="128"
          change="12"
          trend="up"
          tone="neutral"
          changeContext="par rapport à hier"
          text={{ up: "En hausse", down: "En baisse", flat: "Sans changement" }}
        />
      </li>
      <li className="grid" lang="rw">
        <StatCard
          label="Imisanzu yakiriwe muri uku kwezi"
          value="Frw 4.2B"
          change="3%"
          trend="up"
          changeContext="ugereranyije n'ukwezi gushize"
          text={{ up: "Byazamutse", down: "Byagabanutse", flat: "Nta mpinduka" }}
        />
      </li>
    </ul>
  );
}
