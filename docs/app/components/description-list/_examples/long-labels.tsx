import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

export function TranslatedDetails() {
  return (
    <div className="flex flex-col gap-32">
      <DescriptionList lang="fr" locale="fr-RW" text={{ empty: "Non renseigné", copy: "Copier", copied: "copié" }} aria-label="Détails de la pension">
        <DescriptionItem label="Type de pension demandée">Pension de survivant pour le conjoint</DescriptionItem>
        <DescriptionItem label="Revenu mensuel de la pension avant déductions" amount={394654} />
        <DescriptionItem label="Date d'entrée en vigueur" date="2024-10-01" />
        <DescriptionItem label="Numéro de compte bancaire" copyable>
          401240023545
        </DescriptionItem>
      </DescriptionList>
      <DescriptionList layout="inline" lang="rw" text={{ empty: "Ntibyatanzwe", copy: "Koporora", copied: "byakoporowe", currency: "Frw" }} aria-label="Amakuru y'umunyamuryango">
        <DescriptionItem label="Igihe yatangiye gutanga imisanzu">Imyaka 26 n'amezi 7</DescriptionItem>
        <DescriptionItem label="Pansiyo ya buri kwezi" amount={394654} />
        <DescriptionItem label="Nimero ya telefoni" />
      </DescriptionList>
    </div>
  );
}
