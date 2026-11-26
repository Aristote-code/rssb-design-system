import type { Metadata } from "next";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { ScaleTable } from "@/components/docs/ScaleTable";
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
      lead="Two elevation shadows, the faint lift of a white button and a focus ring. Each has a light and a dark value."
      families={[
        {
          id: "scale",
          title: "Shadows",
          description: "Each card is drawn with its token in the current theme. Offsets are on the 4px grid.",
          content: <ScaleTable kind="shadow" items={items} caption="Shadow tokens" />,
        },
      ]}
      usage={{
        intro: (
          <>
            Use <Code>shadow-subtle</Code> for cards on the page and <Code>shadow-float</Code> for dialogs, menus and
            popovers (the classes have the same names). <Code>shadow-control</Code> is the 1px lift under the outline and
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
