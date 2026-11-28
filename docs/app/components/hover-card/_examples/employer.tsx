import { Badge } from "@/registry/ui/badge";
import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

export function EmployerPreview() {
  return (
    <p className="m-0 text-content-regular text-primary">
      Employer:{" "}
      <HoverCard>
        <HoverCardTrigger>
          <Link href="#employer-102345678">Umucyo Builders Ltd</Link>
        </HoverCardTrigger>
        <HoverCardContent>
          <HoverCardHeader
            organisation={{ name: "Umucyo Builders Ltd" }}
            title="Umucyo Builders Ltd"
            description="TIN 102 345 678"
            badge={<Badge variant="success">Active</Badge>}
          />
          <HoverCardDetails>
            <HoverCardDetail label="Employees">42</HoverCardDetail>
            <HoverCardDetail label="Last declaration">November 2026</HoverCardDetail>
            <HoverCardDetail label="Balance">0 RWF</HoverCardDetail>
          </HoverCardDetails>
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}
