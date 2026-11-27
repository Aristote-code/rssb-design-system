import { ProgressBar } from "@/registry/ui/progress-bar";

export function UploadingInThreeLanguages() {
  return (
    <div className="grid gap-24">
      <ProgressBar lang="en" label="Uploading the medical certificate for your maternity leave claim" value={52} hint="About 20 seconds left" />
      <ProgressBar lang="fr" label="Téléversement du certificat médical pour votre demande de congé de maternité" value={52} hint="Environ 20 secondes restantes" />
      <ProgressBar lang="rw" label="Turimo kohereza icyemezo cya muganga cy'ikiruhuko cyo kubyara" value={52} hint="Hasigaye amasegonda 20" />
    </div>
  );
}
