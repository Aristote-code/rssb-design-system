import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

export function FrenchPopover() {
  return (
    <div lang="fr">
      <Popover>
        <PopoverTrigger>
          <Button variant="outline">Qui est une personne à charge ?</Button>
        </PopoverTrigger>
        <PopoverContent title="Personnes à charge" description="Les personnes que vos prestations couvrent aussi." text={{ close: "Fermer" }}>
          <p className="text-secondary">Votre conjoint et vos enfants de moins de 21 ans, ou de moins de 25 ans pendant leurs études.</p>
        </PopoverContent>
      </Popover>
    </div>
  );
}
