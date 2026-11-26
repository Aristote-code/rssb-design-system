import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FoundationPage, type Family } from "@/components/docs/FoundationPage";
import { TypeSpecimens, Typefaces } from "@/components/docs/TypeSpecimens";
import { Code } from "@/components/docs/Typography";
import { rssb } from "@/lib/rssb";
import { tokenExcerpt } from "@/lib/tokens";

export const metadata: Metadata = { title: "Typography" };

const INTRO: Record<string, ReactNode> = {
  Headings: "Display and heading styles, all Bold. Display sizes are for marketing pages; product screens start at heading-3.",
  Body: (
    <>
      Body, caption and emphasis styles. Every line height is in pixels.
    </>
  ),
  Label: "A small bold label for button tags, small badges and counters.",
  Button: "The label of each button size. Small and Medium share caption-bold's values, Large shares content-bold's.",
};

const usageCode = `.benefit-summary h2 {
  font-family: var(--rssb-font-sans);
  font-size: var(--rssb-type-heading-4-size);
  line-height: var(--rssb-type-heading-4-line-height);
  font-weight: var(--rssb-type-heading-4-weight);
}
.benefit-summary p {
  font-size: var(--rssb-type-content-regular-size);
  line-height: var(--rssb-type-content-regular-line-height);
  font-weight: var(--rssb-type-content-regular-weight);
}`;

export default function TypographyPage() {
  const { groups } = rssb().type;
  const families: Family[] = [
    {
      id: "typeface",
      title: "Typeface",
      description: "DM Sans for everything people read, in three weights. Code uses the system monospace font.",
      content: <Typefaces />,
    },
    ...groups.map((g) => ({
      id: g.name.toLowerCase(),
      title: g.name,
      description: INTRO[g.name],
      content: <TypeSpecimens group={g} />,
    })),
  ];
  return (
    <FoundationPage
      href="/foundations/typography"
      title="Typography"
      lead="One type ramp in DM Sans. Every style below is drawn at its real size with its size, line height and weight; line heights are in pixels."
      families={families}
      usage={{
        intro: (
          <>
            Each style is three tokens used together: <Code>--rssb-type-{"{style}"}-size</Code>,{" "}
            <Code>-line-height</Code> and <Code>-weight</Code>. In markup one class sets all three:{" "}
            <Code>text-content-regular</Code>, <Code>text-heading-3</Code>. Letter spacing is 0 for every style. A separate
            mobile ramp is not part of this release.
          </>
        ),
        blocks: [
          {
            path: "/app/tokens.css",
            lang: "css",
            code: tokenExcerpt([
              "--rssb-font-sans",
              "--rssb-font-mono",
              "--rssb-type-heading-4-size",
              "--rssb-type-heading-4-line-height",
              "--rssb-type-heading-4-weight",
              "--rssb-type-content-regular-size",
              "--rssb-type-content-regular-line-height",
              "--rssb-type-content-regular-weight",
            ]),
          },
          { path: "/components/benefit-summary.css", lang: "css", code: usageCode },
        ],
      }}
    />
  );
}
