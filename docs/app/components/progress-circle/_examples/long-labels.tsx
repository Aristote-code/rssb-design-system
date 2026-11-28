import { ProgressCircle } from "@/registry/ui/progress-circle";

export function TranslatedLabels() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-24">
      <ProgressCircle lang="fr" value={156} max={180} valueText="156/180" label="Mois de cotisation pour la pension" />
      <ProgressCircle lang="rw" value={60} label="Umwirondoro wuzuye ku ijana" />
      <ProgressCircle lang="fr" size="lg" value={60} label="Profil complété" />
    </div>
  );
}
