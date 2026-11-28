import type { Metadata } from "next";
import { Badge } from "@/registry/ui/badge";
import { HoverCard, HoverCardContent, HoverCardDetail, HoverCardDetails, HoverCardHeader, HoverCardTrigger } from "@/registry/ui/hover-card";
import { Link } from "@/registry/ui/link";

/** Test fixture (not in the nav, not indexed): a member, an employer, a facility, a Kinyarwanda card and an open card, one per [data-case] cell, for tests/hover-card.test.mjs. The Kinyarwanda card opens only with ?open=1: an open card is portalled to the body, outside the main landmark. */
export const metadata: Metadata = { title: "Hover card fixtures", robots: { index: false } };

export default async function HoverCardFixtures({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  // The static export (Netlify) has no query string; tests run against the dev server, which does.
  const { open } = process.env.NEXT_OUTPUT === "export" ? { open: undefined } : await searchParams;
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Hover card fixtures</h1>
      <p data-case="member" className="m-0 text-content-regular text-primary">
        <a href="#before">Before</a> Member{" "}
        <HoverCard>
          <HoverCardTrigger>
            <Link href="#member">Uwase Diane</Link>
          </HoverCardTrigger>
          <HoverCardContent>
            <HoverCardHeader avatar={{ name: "Uwase Diane" }} title="Uwase Diane" description="RSSB 1199 0800 1234 5678" badge={<Badge variant="success">Active</Badge>} />
            <HoverCardDetails>
              <HoverCardDetail label="Employer">Umucyo Builders Ltd</HoverCardDetail>
              <HoverCardDetail label="Scheme">Medical, pension</HoverCardDetail>
            </HoverCardDetails>
          </HoverCardContent>
        </HoverCard>{" "}
        <a href="#after">After</a>
      </p>
      <p data-case="employer" className="m-0 text-content-regular text-primary">
        Employer{" "}
        <HoverCard openDelay={0} closeDelay={0}>
          <HoverCardTrigger>
            <Link href="#employer">Umucyo Builders Ltd</Link>
          </HoverCardTrigger>
          <HoverCardContent>
            <HoverCardHeader organisation={{ name: "Umucyo Builders Ltd" }} title="Umucyo Builders Ltd" description="TIN 102 345 678" />
          </HoverCardContent>
        </HoverCard>
      </p>
      <p data-case="facility" className="m-0 text-content-regular text-primary">
        Facility{" "}
        <HoverCard>
          <HoverCardTrigger>
            <Link href="#facility">Kibagabaga Hospital</Link>
          </HoverCardTrigger>
          <HoverCardContent>
            <HoverCardHeader icon="hospital" title="Kibagabaga Hospital" description="District hospital, Gasabo" />
          </HoverCardContent>
        </HoverCard>
      </p>
      <div data-case="open" className="pb-64">
        <HoverCard defaultOpen={open === "1"}>
          <HoverCardTrigger>
            <Link href="#open">Mukamana Claudine</Link>
          </HoverCardTrigger>
          <HoverCardContent lang="rw">
            <HoverCardHeader avatar={{ name: "Mukamana Claudine" }} title="Mukamana Claudine" description="RSSB 1192 0700 3310 4412" />
            <HoverCardDetails>
              <HoverCardDetail label="Abakozi bamenyekanishijwe uyu mwaka wose">Inzozi Schools n&apos;andi mashuri yigenga</HoverCardDetail>
            </HoverCardDetails>
          </HoverCardContent>
        </HoverCard>
      </div>
    </main>
  );
}
