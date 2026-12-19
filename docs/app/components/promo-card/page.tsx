import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { VoluntaryScheme } from "./_examples/banner";
import { WantToGoFurther } from "./_examples/hero";
import { MemberMenu } from "./_examples/in-menu";
import { MuKinyarwanda } from "./_examples/translated";
import { WithPicture } from "./_examples/with-picture";

export const metadata: Metadata = { title: "Promo card" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "promo-card", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/").replace(/@\/registry\/illustrations"/g, '@/components/illustrations"').trimEnd();
}

const usageCode = `import { Button } from "@/components/ui/button";
import { PromoCard } from "@/components/ui/promo-card";
import { SideNavigationFooter } from "@/components/ui/side-navigation";

export function MemberMenuFooter({ showPromo, hidePromo }: { showPromo: boolean; hidePromo: () => void }) {
  return (
    <SideNavigationFooter
      promo={
        showPromo ? (
          <PromoCard
            variant="compact"
            title="Want to go further?"
            description="Contribute voluntarily and build a stronger pension."
            action={<Button variant="on-brand" asChild><a href="/voluntary">Start contributing</a></Button>}
            onDismiss={hidePromo}
          />
        ) : null
      }
    >
      {/* Help and support, the User chip */}
    </SideNavigationFooter>
  );
}`;

export default function PromoCardPage() {
  const examples: ComponentExample[] = [
    {
      id: "in-menu",
      title: "In the side menu",
      notes: [
        "At the foot of a member's side menu, above the footer's links: SideNavigationFooter promo. The items scroll between the header and the card; on a short window the card gives way first, so the items keep three rows on screen. The collapsed rail never shows it.",
        "One card in a menu, member products only: it sells something to a member, so a staff menu never has one.",
      ],
      a11y: "The card is a group named by its title. Dismiss is a button named \"Dismiss\"; when the card goes, focus moves to the next thing on the page.",
      code: source("in-menu"),
      render: <MemberMenu />,
    },
    {
      id: "banner",
      title: "A banner in the content",
      notes: [
        "variant=\"banner\": one band with a title, one sentence and one on-brand action. It is the content's one gradient surface: never beside a MemberSummary, and never promoting what the menu card already promotes.",
      ],
      code: source("banner"),
      render: (
        <ExampleWidth id="banner" width="full">
          <VoluntaryScheme />
        </ExampleWidth>
      ),
    },
    {
      id: "with-picture",
      title: "With a picture",
      notes: ["media puts a decorative picture at the end, which may rise past the top edge. It goes below 768, where the text needs the room. dismissible adds Dismiss to a banner."],
      code: source("with-picture"),
      render: (
        <ExampleWidth id="with-picture" width="full">
          <WithPicture />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "In Kinyarwanda",
      notes: ["Every word is yours, from the translation files, Dismiss's name too (text.dismiss). The card grows with the words; nothing is cut."],
      code: source("translated"),
      render: <MuKinyarwanda />,
    },
  ];

  return (
    <ComponentDocPage
      id="promo-card"
      hero={{ code: source("hero"), render: <WantToGoFurther /> }}
      usage={{
        path: "/app/member-menu.tsx",
        code: usageCode,
        intro: "Invite a member to one thing they can act on (the voluntary scheme, a new service) with one action, on the brand gradient.",
        guidance: [
          "Member products only. One at a time: the menu card or one banner, never two, and never both promoting the same thing.",
          "The action is one on-brand Button; a gradient button would vanish on the gradient.",
          "The menu card is dismissible: remember the choice in onDismiss and stop rendering it.",
          "A title that invites, one sentence on what the person gets, a verb on the button.",
        ],
      }}
      examples={examples}
    />
  );
}
