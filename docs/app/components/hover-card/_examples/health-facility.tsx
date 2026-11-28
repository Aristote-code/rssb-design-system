import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

export function HealthFacilityPreview() {
  return (
    <p className="m-0 text-content-regular text-primary">
      Treated at{" "}
      <HoverCard>
        <HoverCardTrigger>
          <Link href="#facility-HF-0412">Kibagabaga Hospital</Link>
        </HoverCardTrigger>
        <HoverCardContent>
          <HoverCardHeader icon="hospital" title="Kibagabaga Hospital" description="District hospital, Gasabo" />
          <HoverCardDetails>
            <HoverCardDetail label="Facility code">HF-0412</HoverCardDetail>
            <HoverCardDetail label="Contracted since">2014</HoverCardDetail>
            <HoverCardDetail label="Phone">+250 252 580 520</HoverCardDetail>
          </HoverCardDetails>
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}
