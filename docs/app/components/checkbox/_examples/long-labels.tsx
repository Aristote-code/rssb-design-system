import { Checkbox } from "@/registry/ui/checkbox";

export function DeclarationTranslated() {
  return (
    <div className="grid">
      <div lang="rw">
        <Checkbox
          name="declarationRw"
          label="Nemeza ko amakuru natanze ari ukuri kandi ko nzamenyesha RSSB igihe cyose hari ikintu gihindutse"
          description="Gutanga amakuru atari yo bishobora gutuma uhagarikirwa inyungu zawe"
        />
      </div>
      <div lang="fr">
        <Checkbox
          name="declarationFr"
          label="Je confirme que les informations fournies sont exactes et j'informerai la RSSB de tout changement"
          description="Des informations inexactes peuvent entraîner la suspension de vos prestations"
        />
      </div>
    </div>
  );
}
