import type { Metadata } from "next";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { ScaleTable } from "@/components/docs/ScaleTable";
import { FigmaParityTable } from "@/components/docs/FigmaParityTable";
import { Code } from "@/components/docs/Typography";
import { cssVar, rssb } from "@/lib/rssb";
import { tokenExcerpt } from "@/lib/tokens";

export const metadata: Metadata = { title: "Radius" };

const usageCode = `.summary-card {
  border-radius: var(--rssb-radius-lg);
  padding: var(--rssb-space-24);
}
.summary-card .tag {
  border-radius: var(--rssb-radius-sm);
}`;

export default function RadiusPage() {
  const items = rssb().radius.tokens.map((t) => ({ name: t.name, cssVar: cssVar(t.name), usage: t.usage }));
  return (
    <FoundationPage
      href="/foundations/radius"
      title="Radius"
      lead="Four corner radii on the 4px grid and one for pills and avatars. Badges use 4, controls 8, modals 12."
      families={[
        {
          id: "scale",
          title: "Radius scale",
          description: "Each square is drawn with its token.",
          content: <ScaleTable kind="radius" items={items.filter((t) => t.name.startsWith("radius-"))} caption="Radius tokens" />,
        },
        {
          id: "button-radius",
          title: "Button radius",
          description: "The component token the Button reads. It points at radius-md.",
          content: <ScaleTable kind="radius" items={items.filter((t) => !t.name.startsWith("radius-"))} caption="Button radius token" />,
        },
        {
          id: "same-as-figma",
          title: "Same as Figma",
          description: "Where the member portal uses one radius for one kind of thing, ours is the same; where its value is off the 4px grid, ours is the nearest step. Checked by npm run validate:tokens from the same data.",
          content: <FigmaParityTable family="radius" caption="Radius: ours and Figma's" />,
        },
      ]}
      usage={{
        intro: (
          <>
            Container radius goes by size: badges and checkboxes 4 (<Code>radius-sm</Code>), controls 8 (
            <Code>radius-md</Code>: buttons, inputs, selects), cards, callouts and modals 12 (<Code>radius-lg</Code>),
            page-level cards and large panels 16 (<Code>radius-xl</Code>). Nested corners step down, so an inner surface uses a smaller
            token than its frame. In markup, use the class: <Code>rounded-md</Code>, <Code>rounded-lg</Code>,{" "}
            <Code>rounded-xl</Code>. Radius never uses a spacing token.
          </>
        ),
        blocks: [
          { path: "/app/tokens.css", lang: "css", code: tokenExcerpt(items.map((t) => t.cssVar)) },
          { path: "/components/summary-card.css", lang: "css", code: usageCode },
        ],
      }}
    />
  );
}
