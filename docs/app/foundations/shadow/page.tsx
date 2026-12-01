import type { Metadata } from "next";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { ScaleTable } from "@/components/docs/ScaleTable";
import { FigmaParityTable } from "@/components/docs/FigmaParityTable";
import { Code } from "@/components/docs/Typography";
import { cssVar, rssb } from "@/lib/rssb";
import { tokenExcerpt } from "@/lib/tokens";

export const metadata: Metadata = { title: "Shadow" };

const usageCode = `.modal {
  background: var(--rssb-bg-raised);
  border-radius: var(--rssb-radius-xl);
  box-shadow: var(--rssb-shadow-float);
}
.custom-control:focus-visible {
  outline: none;
  box-shadow: var(--rssb-shadow-focus-ring);
}`;

export default function ShadowPage() {
  const items = rssb().shadow.tokens.map((t) => ({ name: t.name, cssVar: cssVar(t.name), usage: t.usage }));
  return (
    <FoundationPage
      href="/foundations/shadow"
      title="Shadow"
      lead="Two elevation shadows, the faint lift of a white control and a focus ring, each with a light and a dark value; and the blur behind a scrim."
      families={[
        {
          id: "scale",
          title: "Shadows",
          description: "Each card is drawn with its token in the current theme. Offsets are on the 4px grid.",
          content: <ScaleTable kind="shadow" items={items} caption="Shadow tokens" />,
        },
        {
          id: "scrim",
          title: "Scrim",
          description: (
            <>
              Behind a modal or drawer the page is dimmed by <Code>bg-scrim</Code> and blurred by <Code>scrim-blur</Code> (8,
              the class <Code>backdrop-blur-scrim</Code>). The Modal and Drawer set both; nothing else is blurred.
            </>
          ),
        },
        {
          id: "same-as-figma",
          title: "Same as Figma",
          description: "The control and subtle shadows and the scrim blur are the member portal's recipes exactly. Checked by npm run validate:tokens from the same data.",
          content: (
            <>
              <FigmaParityTable family="shadow" caption="Shadows: ours and Figma's" />
              <FigmaParityTable family="blur" caption="Blur: ours and Figma's" />
            </>
          ),
        },
      ]}
      usage={{
        intro: (
          <>
            Shadows are only for things that float. Use <Code>shadow-float</Code> for dialogs, menus and popovers and{" "}
            <Code>shadow-subtle</Code> for a panel that rests above the page without an edge (a sticky action bar); a card
            has an edge, not a shadow (the classes have the same names). <Code>shadow-control</Code> is the 1px lift under the outline and
            destructive Buttons; the Button applies it, so never add it yourself. <Code>shadow-focus-ring</Code> draws the
            focus ring for a control that cannot use an outline; prefer the <Code>focus-visible:focus-ring</Code> class, a
            2px outline in <Code>border-focus</Code> with a 2px offset.
          </>
        ),
        blocks: [
          { path: "/app/tokens.css", lang: "css", code: tokenExcerpt(items.map((t) => t.cssVar), { dark: true }) },
          { path: "/components/modal.css", lang: "css", code: usageCode },
        ],
      }}
    />
  );
}
