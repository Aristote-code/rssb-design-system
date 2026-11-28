import { Kbd } from "@/registry/ui/kbd";

const fr = { "⌘": "Commande", "⇧": "Maj", "↵": "Entrée", "↑": "Flèche haut", "↓": "Flèche bas" };

export function FrenchKeys() {
  return (
    <p lang="fr" className="m-0 flex flex-wrap items-center gap-x-16 gap-y-8 font-sans text-caption-regular text-secondary">
      <span className="flex items-center gap-4">
        <Kbd text={fr}>⌘</Kbd>
        <Kbd>K</Kbd> Rechercher
      </span>
      <span className="flex items-center gap-4">
        <Kbd text={fr}>↑</Kbd>
        <Kbd text={fr}>↓</Kbd> Se déplacer
      </span>
      <span className="flex items-center gap-4">
        <Kbd text={fr}>↵</Kbd> Ouvrir
      </span>
      <span className="flex items-center gap-4">
        <Kbd>Échap</Kbd> Fermer
      </span>
    </p>
  );
}
