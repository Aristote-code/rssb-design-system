import { SkipLink } from "@/registry/ui/skip-link";

/* Tab through the box: Kinyarwanda, then French. A docs preview with its own targets. */
export function TranslatedSkipLinks() {
  return (
    <div className="flex w-full flex-col gap-16">
      <div lang="rw" className="relative rounded-lg border border-solid border-default bg-page p-64">
        <SkipLink href="#skip-rw-main">Simbukira ku bikubiyemo</SkipLink>
        <div id="skip-rw-main" tabIndex={-1} role="region" aria-label="Ibikubiyemo" className="text-content-regular text-primary focus-visible:focus-ring">
          Ibikubiyemo by&apos;ipaji
        </div>
      </div>
      <div lang="fr" className="relative rounded-lg border border-solid border-default bg-page p-64">
        <SkipLink href="#skip-fr-main">Aller au contenu principal</SkipLink>
        <div id="skip-fr-main" tabIndex={-1} role="region" aria-label="Contenu principal" className="text-content-regular text-primary focus-visible:focus-ring">
          Contenu principal de la page
        </div>
      </div>
    </div>
  );
}
