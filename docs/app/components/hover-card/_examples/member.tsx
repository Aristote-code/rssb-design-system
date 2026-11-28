import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

export function MemberInSentence() {
  return (
    <p className="m-0 text-content-regular text-primary">
      Refund requested by{" "}
      <HoverCard>
        <HoverCardTrigger>
          <Link href="#member-1199080012345678">Uwase Diane</Link>
        </HoverCardTrigger>
        <HoverCardContent>
          <HoverCardHeader avatar={{ name: "Uwase Diane" }} title="Uwase Diane" description="RSSB 1199 0800 1234 5678" />
          <HoverCardDetails>
            <HoverCardDetail label="Date of birth">14 March 1991</HoverCardDetail>
            <HoverCardDetail label="Phone">+250 788 123 456</HoverCardDetail>
            <HoverCardDetail label="Dependants">3</HoverCardDetail>
          </HoverCardDetails>
        </HoverCardContent>
      </HoverCard>{" "}
      on 25 November.
    </p>
  );
}
