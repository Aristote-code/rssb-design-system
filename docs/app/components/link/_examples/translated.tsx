import { Link } from "@/registry/ui/link";

export function LinksInThreeLanguages() {
  return (
    <div className="grid max-w-measure-narrow gap-12">
      <p lang="fr" className="text-content-regular text-primary">
        Consultez les <Link href="#taux">taux de cotisation</Link> avant votre déclaration mensuelle.
      </p>
      <Link lang="fr" variant="standalone" external text={{ newTab: "(s'ouvre dans un nouvel onglet)" }} href="https://irembo.gov.rw">
        Obtenir un acte de naissance sur Irembo
      </Link>
      <Link lang="rw" variant="standalone" size="sm" arrow="forward" href="#imisanzu">
        Reba amateka y&apos;imisanzu yawe yose
      </Link>
    </div>
  );
}
