import { Spinner } from "@/registry/ui/spinner";

export function LoadingInThreeLanguages() {
  return (
    <div className="grid gap-16">
      <Spinner lang="en" label="Loading your monthly contributions" />
      <Spinner lang="fr" label="Chargement de vos cotisations mensuelles" />
      <Spinner lang="rw" label="Turimo gushaka imisanzu yawe ya buri kwezi" />
    </div>
  );
}
