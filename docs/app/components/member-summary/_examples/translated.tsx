"use client";

import { MemberSummary } from "@/registry/ui/member-summary";

/* In French: the labels, the status and every button word come from the translation files. */
export function EnFrancais() {
  return (
    <div lang="fr">
      <MemberSummary
        name="Mugisha Jean"
        status={{ label: "Couverture médicale active", tone: "success" }}
        text={{
          show: "Afficher",
          hide: "Masquer",
          hidden: (end) => `Masqué, se termine par ${end}`,
          copy: (label) => `Copier ${label}`,
          copied: (label) => `${label} copié`,
        }}
        facts={[
          { label: "Numéro RSSB", value: "10467015E", copyable: true },
          { label: "Numéro d'identité", value: "1 1985 8 0023450 0 22", copyValue: "1198580023450022", copyable: true, sensitive: true },
          { label: "Téléphone", value: "+250 788 123 456", copyValue: "+250788123456", copyable: true, sensitive: true },
          { label: "Date de naissance", value: "27 mars 1985" },
        ]}
      />
    </div>
  );
}
