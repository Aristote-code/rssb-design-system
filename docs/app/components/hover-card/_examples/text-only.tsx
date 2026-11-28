import { HoverCard, HoverCardContent, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

export function TextOnly() {
  return (
    <p className="m-0 text-content-regular text-primary">
      Paid into{" "}
      <HoverCard>
        <HoverCardTrigger>
          <Link href="#bank-account">Bank of Kigali ••• 4821</Link>
        </HoverCardTrigger>
        <HoverCardContent>
          <HoverCardHeader organisation={{ name: "Bank of Kigali" }} title="Bank of Kigali" description="Current account ending 4821, added 2 March 2024" />
        </HoverCardContent>
      </HoverCard>
    </p>
  );
}
