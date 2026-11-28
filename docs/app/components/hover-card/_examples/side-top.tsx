import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

export function OpensAbove() {
  return (
    <p className="m-0 text-content-regular text-primary">
      Dependant:{" "}
      <HoverCard>
        <HoverCardTrigger>
          <Link href="#dependant-ishimwe">Ishimwe Kevin</Link>
        </HoverCardTrigger>
        <HoverCardContent side="top" align="center">
          <HoverCardHeader avatar={{ name: "Ishimwe Kevin" }} title="Ishimwe Kevin" description="Son, 12 years" />
          <HoverCardDetails>
            <HoverCardDetail label="Covered until">31 December 2026</HoverCardDetail>
          </HoverCardDetails>
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}
