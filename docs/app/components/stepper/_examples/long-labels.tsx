import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Informations personnelles du demandeur", description: "Nom, numéro d'identification nationale et coordonnées" },
  { label: "Historique d'emploi et des cotisations", description: "Employeurs, dates d'entrée et de sortie" },
  { label: "Coordonnées bancaires pour le versement" },
];

export function StepsInFrench() {
  return (
    <Stepper
      lang="fr"
      layout="full"
      steps={steps}
      current={2}
      text={{ label: "Étapes de la demande de pension", stepOf: (step, count) => `Étape ${step} sur ${count}`, complete: "Terminée", upcoming: "Pas commencée" }}
      className="w-full"
    />
  );
}
