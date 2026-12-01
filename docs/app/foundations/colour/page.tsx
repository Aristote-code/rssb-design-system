import type { Metadata } from "next";
import { ContrastTable } from "@/components/docs/ContrastTable";
import { FoundationPage, type Family } from "@/components/docs/FoundationPage";
import { SemanticColourTable } from "@/components/docs/SemanticColourTable";
import { DocTable } from "@/components/docs/DocTable";
import { FigmaParityTable } from "@/components/docs/FigmaParityTable";
import { figmaKept } from "@/lib/figma-parity";
import { Code } from "@/components/docs/Typography";
import { cssVar, primitives, semantic } from "@/lib/rssb";
import { tokenExcerpt } from "@/lib/tokens";

export const metadata: Metadata = { title: "Colour" };

const grid = (family: string) => primitives(family).map((t) => ({ name: t.name, cssVar: cssVar(t.name) }));
const h3 = "mb-8 mt-32 text-md font-semibold tracking-body text-text-strong";

const families: Family[] = [
  {
    id: "primary",
    title: "Primary",
    description: (
      <>
        Indigo. <Code>primary-600</Code> is the UI primary: buttons, links, focus. The deeper steps cover hover and
        pressed fills; 900 is a primary tint for dark surfaces.
      </>
    ),
    tokens: grid("primary"),
  },
  {
    id: "neutral",
    title: "Neutral",
    description: (
      <>
        Text, borders and surfaces. <Code>neutral-900</Code> is the RSSB black. <Code>neutral-75</Code> is the member
        portal&apos;s page background, the App shell&apos;s canvas (<Code>bg-canvas</Code>). Readable grey text starts at{" "}
        <Code>neutral-500</Code>; steps 700 to 950 are the dark-theme surfaces.
      </>
    ),
    tokens: grid("neutral"),
  },
  {
    id: "error",
    title: "Error",
    description: (
      <>
        Errors and destructive actions. Use <Code>error-700</Code> or darker for text; <Code>error-600</Code> is 4.34:1
        on white, enough for borders and icons only.
      </>
    ),
    tokens: grid("error"),
  },
  {
    id: "warning",
    title: "Warning",
    description: (
      <>
        Warnings. Steps up to 700 are too light for text on white; use <Code>warning-800</Code> for warning text on
        light surfaces and <Code>warning-300</Code> on dark ones.
      </>
    ),
    tokens: grid("warning"),
  },
  {
    id: "success",
    title: "Success",
    description: (
      <>
        Confirmations and completed states. Use <Code>success-800</Code> for success text on light surfaces; the lighter
        steps are too light for text on white.
      </>
    ),
    tokens: grid("success"),
  },
  {
    id: "base-and-brand",
    title: "Base and brand",
    description: (
      <>
        One white. <Code>brand-navy</Code> is the RSSB logo navy: for the logo and header artwork only, never for UI
        controls. <Code>brand-blue</Code> is the second brand blue, brighter than the primary: through{" "}
        <Code>bg-brand-accent</Code>, the one action on a brand gradient (white on it is 6.56:1).
      </>
    ),
    tokens: [...primitives("white"), ...primitives("brand")].map((t) => ({ name: t.name, cssVar: cssVar(t.name) })),
  },
  {
    id: "disabled",
    title: "Disabled",
    description: (
      <>
        Muted greys and tints for disabled controls, less saturated than the enabled colours they fade:{" "}
        <Code>disabled-grey</Code> has no hue, <Code>disabled-indigo</Code> and <Code>disabled-red</Code> keep a little
        of the primary and error hues, and <Code>disabled-red-dark</Code> is the dark faded fill of the solid red button
        (<Code>disabled-red</Code> is its light one). Read through the semantic disabled tokens, such as{" "}
        <Code>text-disabled</Code>.
      </>
    ),
    tokens: grid("disabled"),
  },
  {
    id: "semantic",
    title: "Semantic tokens",
    description: (
      <>
        Components use these, never the primitives. Each one points at a primitive in the light theme and at another in
        the dark theme, so a component does not change between themes.
      </>
    ),
    content: (
      <>
        <h3 id="semantic-text" className={h3}>
          Text
        </h3>
        <SemanticColourTable tokens={semantic("text")} caption="Text colour tokens, light and dark" />
        <h3 id="semantic-backgrounds" className={h3}>
          Backgrounds
        </h3>
        <SemanticColourTable tokens={semantic("bg")} caption="Background colour tokens, light and dark" />
        <h3 id="semantic-borders-and-icons" className={h3}>
          Borders and icons
        </h3>
        <SemanticColourTable
          tokens={[...semantic("border"), ...semantic("icon")]}
          caption="Border and icon colour tokens, light and dark"
        />
      </>
    ),
  },
  {
    id: "same-as-figma",
    title: "Same as Figma",
    description: (
      <>
        The palette is the RSSB member portal&apos;s. Every value below is checked against it by{" "}
        <Code>npm run validate:tokens</Code>, which reads the same data as this table; a value that differs says why.
      </>
    ),
    content: (
      <>
        <FigmaParityTable family="colour" caption="Colour: ours and Figma's" />
        <h3 id="same-as-figma-edges" className={h3}>
          Edges
        </h3>
        <FigmaParityTable family="border" caption="Edges: ours and Figma's" />
      </>
    ),
  },
  {
    id: "kept",
    title: "Kept on purpose",
    description: "Colours and sizes the member portal draws that the system does not take, and why.",
    content: (
      <DocTable
        caption="Figma values the system does not take"
        columns={[
          { label: "In Figma", width: "34%" },
          { label: "Instead", width: "26%" },
          { label: "Why", width: "40%" },
        ]}
        rows={figmaKept().map((k) => ({ key: k.figma, cells: [<Code key="a">{k.figma}</Code>, <Code key="b">{k.instead}</Code>, k.why] }))}
      />
    ),
  },
  {
    id: "contrast",
    title: "Contrast",
    description: (
      <>
        Every text token is at least 4.5:1, and every focus ring, icon and state edge (hover, focus, error) at least 3:1,
        on each surface its usage names, in both themes. Decorative edges (<Code>border-default</Code>) and the light
        resting edge every control shares (<Code>border-soft</Code>, <Code>border-error-soft</Code>) only need to stay
        visible. The table shows the lowest pair; <Code>npm run check:contrast</Code> lists them all.
      </>
    ),
    content: <ContrastTable caption="Lowest contrast per token, light and dark" />,
  },
];

const excerptTokens = [
  "--rssb-text-primary",
  "--rssb-text-secondary",
  "--rssb-text-muted",
  "--rssb-bg-page",
  "--rssb-bg-surface",
  "--rssb-border-strong",
  "--rssb-bg-primary",
  "--rssb-border-focus",
];

const usageCode = `.contribution-notice {
  background: var(--rssb-bg-surface);
  border: 1px solid var(--rssb-border-default);
  color: var(--rssb-text-secondary);
}
.contribution-notice h2 {
  color: var(--rssb-text-primary);
}
.contribution-notice .error {
  color: var(--rssb-text-error);
}`;

export default function ColourPage() {
  return (
    <FoundationPage
      href="/foundations/colour"
      title="Colour"
      lead="The RSSB core palette: indigo primary, neutrals, three status colours, white, the logo navy and the disabled tints, plus the semantic tokens components use. Select a value to copy it."
      kind="colour"
      families={families}
      usage={{
        intro: [
          <>
            Use the semantic tokens, never the primitives. A semantic token says what a colour is for (
            <Code>--rssb-text-secondary</Code>, <Code>--rssb-border-strong</Code>) and picks the right primitive for each
            theme.
          </>,
          <>
            In markup, use the class of the same name from the RSSB Tailwind preset: <Code>bg-surface</Code>,{" "}
            <Code>text-secondary</Code>, <Code>border-strong</Code>; icon colours are <Code>text-icon-default</Code>,{" "}
            <Code>text-icon-strong</Code> and <Code>text-icon-brand</Code> (standalone bulk icons). In CSS, read the
            custom properties.
          </>,
          <>
            Every token lives in <Code>tokens/tokens.json</Code>. <Code>npm run tokens</Code> writes them to{" "}
            <Code>app/tokens.css</Code> as <Code>--rssb-</Code> custom properties, and the preset to{" "}
            <Code>registry/tailwind/rssb-preset.cjs</Code>; never edit either by hand.
          </>,
        ],
        blocks: [
          {
            path: "/app/tokens.css",
            lang: "css",
            before: "The semantic tokens most components need, as written for each theme:",
            code: tokenExcerpt(excerptTokens, { dark: true }),
          },
          {
            path: "/components/contribution-notice.css",
            lang: "css",
            before: "In a component, read the custom properties:",
            code: usageCode,
          },
        ],
      }}
    />
  );
}
