import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

export function AssignedOfficer() {
  return (
    <p className="m-0 text-content-regular text-primary">
      Assigned to{" "}
      <HoverCard>
        <HoverCardTrigger>
          <Link href="#staff-habimana">Habimana Jean</Link>
        </HoverCardTrigger>
        <HoverCardContent>
          <HoverCardHeader avatar={{ name: "Habimana Jean" }} title="Habimana Jean" description="Claims officer, Kigali branch" />
          <HoverCardDetails>
            <HoverCardDetail label="Open cases">14</HoverCardDetail>
            <HoverCardDetail label="Extension">2104</HoverCardDetail>
          </HoverCardDetails>
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}
