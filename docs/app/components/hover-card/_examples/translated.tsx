import { Badge } from "@/registry/ui/badge";
import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

export function TranslatedPreview() {
  return (
    <div className="flex flex-col gap-12">
      <p lang="rw" className="m-0 text-content-regular text-primary">
        Umukoresha:{" "}
        <HoverCard>
          <HoverCardTrigger>
            <Link href="#employer-rw">Umucyo Builders Ltd</Link>
          </HoverCardTrigger>
          <HoverCardContent lang="rw">
            <HoverCardHeader organisation={{ name: "Umucyo Builders Ltd" }} title="Umucyo Builders Ltd" description="TIN 102 345 678" badge={<Badge variant="success">Arakora</Badge>} />
            <HoverCardDetails>
              <HoverCardDetail label="Abakozi bamenyekanishijwe">42</HoverCardDetail>
              <HoverCardDetail label="Imenyekanisha riheruka">Ugushyingo 2026</HoverCardDetail>
            </HoverCardDetails>
          </HoverCardContent>
        </HoverCard>
      </p>
      <p lang="fr" className="m-0 text-content-regular text-primary">
        Employeur :{" "}
        <HoverCard>
          <HoverCardTrigger>
            <Link href="#employer-fr">Umucyo Builders Ltd</Link>
          </HoverCardTrigger>
          <HoverCardContent lang="fr">
            <HoverCardHeader organisation={{ name: "Umucyo Builders Ltd" }} title="Umucyo Builders Ltd" description="NIF 102 345 678" badge={<Badge variant="success">Actif</Badge>} />
            <HoverCardDetails>
              <HoverCardDetail label="Salariés déclarés">42</HoverCardDetail>
              <HoverCardDetail label="Dernière déclaration">Novembre 2026</HoverCardDetail>
            </HoverCardDetails>
          </HoverCardContent>
        </HoverCard>
      </p>
    </div>
  );
}
