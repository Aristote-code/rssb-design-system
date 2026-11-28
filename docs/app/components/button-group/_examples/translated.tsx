import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

/* French and Kinyarwanda labels are longer: three items without icons still fit a phone; more need icon-only items. */
export function TranslatedGroups() {
  return (
    <div className="flex flex-col items-center gap-16">
      <ButtonGroup lang="fr" aria-label="Actions sur la demande">
        <ButtonGroupItem>Archiver</ButtonGroupItem>
        <ButtonGroupItem>Modifier</ButtonGroupItem>
        <ButtonGroupItem>Supprimer</ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup lang="rw" aria-label="Icyemezo">
        <ButtonGroupItem>Reba</ButtonGroupItem>
        <ButtonGroupItem>Capa</ButtonGroupItem>
        <ButtonGroupItem>Kuramo</ButtonGroupItem>
      </ButtonGroup>
    </div>
  );
}
