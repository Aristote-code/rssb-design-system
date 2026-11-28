import { Badge } from "@/registry/ui/badge";
import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

export function SuspendedEmployer() {
  return (
    <p className="m-0 text-content-regular text-primary">
      Employer:{" "}
      <HoverCard>
        <HoverCardTrigger>
          <Link href="#employer-109876543">Nyabugogo Transport Co.</Link>
        </HoverCardTrigger>
        <HoverCardContent>
          <HoverCardHeader
            organisation={{ name: "Nyabugogo Transport Co." }}
            title="Nyabugogo Transport Co."
            description="TIN 109 876 543"
            badge={<Badge variant="error">Suspended</Badge>}
          />
          <HoverCardDetails>
            <HoverCardDetail label="Overdue">3 months</HoverCardDetail>
            <HoverCardDetail label="Balance">1,284,000 RWF</HoverCardDetail>
          </HoverCardDetails>
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}
