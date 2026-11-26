import type { Metadata } from "next";
import { Callout } from "@/components/docs/Callout";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { FoundationPage } from "@/components/docs/FoundationPage";
import { SourceBlock } from "@/components/docs/SourceBlock";
import { Code, P } from "@/components/docs/Typography";
import { cssVar, rssb } from "@/lib/rssb";
import { tokenValue } from "@/lib/tokens";
import { Icon, type IconName } from "@/registry/ui/icon";

export const metadata: Metadata = { title: "Illustration" };

/* The slots come from the empty-state media tokens in tokens.json; nothing here is drawn art. */
const SLOT_TOKENS = ["empty-state-media", "empty-state-media-sm"] as const;
const SLOT_USE: Record<(typeof SLOT_TOKENS)[number], string> = {
  "empty-state-media": "Page-level empty state, onboarding step, success page (md).",
  "empty-state-media-sm": "Empty state inside a card or side panel (sm). An illustration is never shown at this size below the sm breakpoint.",
};

/* Empty states without art: an RSSB Icon at 24 in a soft circle, coloured by the state. */
const STAND_INS: { id: string; label: string; icon: IconName; circle: string }[] = [
  { id: "empty", label: "Empty: nothing here yet", icon: "folder-open", circle: "bg-primary-subtle text-link" },
  { id: "no-results", label: "No results for a search or filter", icon: "search-normal", circle: "bg-primary-subtle text-link" },
  { id: "error", label: "Error: the region failed to load", icon: "status-error", circle: "bg-error-subtle text-error" },
];

const standInCode = `import { Icon } from "@/components/ui/icon";

// Empty-state media without art: an RSSB Icon at 24 in a soft circle the size of the slot.
export function NoClaimsMedia() {
  return (
    <div aria-hidden="true" className="flex size-empty-state-media items-center justify-center rounded-full bg-primary-subtle text-link">
      <Icon name="folder-open" size={24} />
    </div>
  );
}`;

const laterCode = `{/* An RSSB illustration: a decorative image in the slot, hidden below sm. */}
<img src={noClaims} alt="" className="hidden size-empty-state-media sm:block" />

{/* An inline SVG illustration: decorative and safe to inline (no script, no external refs). */}
<NoClaimsArt aria-hidden="true" focusable="false" className="hidden size-empty-state-media sm:block" />`;

export default function IllustrationPage() {
  const tokens = rssb().spacing.tokens.filter((t) => (SLOT_TOKENS as readonly string[]).includes(t.name));
  return (
    <FoundationPage
      href="/foundations/illustration"
      title="Illustration"
      lead="Where RSSB illustrations go, at what size and in which colours. An empty state without RSSB art uses an RSSB icon in a soft circle."
      families={[
        {
          id: "rules",
          title: "Rules",
          description: (
            <>
              Every illustration in an RSSB product comes from the RSSB illustration set. None may be invented, taken from
              stock sites or image generators, or drawn by hand in code. Every screen keeps the slot below, so art drops in
              without a layout change.
            </>
          ),
          content: (
            <>
              <ul className="prose-ul">
                <li>
                  No illustrations in tables, forms and dashboards: people use them to get a task done, and a picture takes
                  space, repeats on every empty row or card and slows them down. An icon and a clear sentence say the same.
                </li>
                <li>
                  An illustration never holds words or numbers: all text comes from the translation files (Kinyarwanda, English,
                  French) and lives in the title and description next to the art.
                </li>
              </ul>
              <Callout tone="note" title="Without art">
              Empty states show an RSSB Icon at 24 in a soft circle (below). Leave a{" "}
              <Code>RSSB-GAP: illustration</Code> marker where a screen would use art.
            </Callout>
            </>
          ),
        },
        {
          id: "where",
          title: "Where illustrations go",
          description: <>Only where a person pauses, never where they work.</>,
          content: (
            <DocTable
              caption="Where illustrations are allowed"
              columns={[
                { label: "Allowed", width: "50%" },
                { label: "Never", width: "50%" },
              ]}
              rows={[
                {
                  key: "1",
                  cells: [
                    <CellText key="a">A page-level empty state the first time someone visits (no claims yet)</CellText>,
                    <CellText key="n">Tables, table rows and empty table bodies</CellText>,
                  ],
                },
                {
                  key: "2",
                  cells: [
                    <CellText key="a">Onboarding steps</CellText>,
                    <CellText key="n">Forms, dialogs, menus and side navigation</CellText>,
                  ],
                },
                {
                  key: "3",
                  cells: [
                    <CellText key="a">Success pages at the end of a task (claim submitted)</CellText>,
                    <CellText key="n">Dashboards, officer tools and other dense screens; repeated cards</CellText>,
                  ],
                },
                {
                  key: "4",
                  cells: [
                    <CellText key="a">At most one per view</CellText>,
                    <CellText key="n">As the only way a message is given; behind text</CellText>,
                  ],
                },
              ]}
            />
          ),
        },
        {
          id: "sizes",
          title: "Size slots",
          description: (
            <>
              Two slots, from the empty-state media tokens. An illustration fills the md slot on page-level screens and is
              hidden below the <Code>sm:</Code> breakpoint (640), where the icon stays.
            </>
          ),
          content: (
            <DocTable
              caption="Illustration size slots"
              columns={[
                { label: "Token", width: "24%" },
                { label: "Value", width: "12%" },
                { label: "Use", width: "46%" },
                { label: "Slot", width: "18%" },
              ]}
              rows={tokens.map((t) => ({
                key: t.name,
                cells: [
                  <Chip key="t">{t.name}</Chip>,
                  <CellText key="v">
                    <span className="font-mono">{tokenValue(cssVar(t.name))}</span>
                  </CellText>,
                  <CellText key="u">{SLOT_USE[t.name as (typeof SLOT_TOKENS)[number]]}</CellText>,
                  <span
                    key="p"
                    aria-hidden="true"
                    className={`flex items-center justify-center rounded-full bg-primary-subtle text-link ${t.name === "empty-state-media" ? "size-empty-state-media" : "size-empty-state-media-sm"}`}
                  >
                    <Icon name="gallery" size={24} />
                  </span>,
                ],
              }))}
            />
          ),
        },
        {
          id: "colour",
          title: "Colour",
          content: (
            <ul className="prose-ul">
              <li>
                RSSB palette only: the primary indigo, the neutrals and, for a state, its status colour. No gradients, no
                blur, no colours from outside <Code>tokens.json</Code>; never the logo navy.
              </li>
              <li>Works on light and dark: each drawing is checked on the light and dark page and surface colours.</li>
              <li>No text in the art. Words come from the translation files and sit beside it (Kinyarwanda, English, French).</li>
              <li>Line weight and corner style follow the RSSB icons: rounded, open, calm.</li>
            </ul>
          ),
        },
        {
          id: "format",
          title: "Format and accessibility",
          content: (
            <>
              <ul className="prose-ul">
                <li>
                  SVG, safe to inline: no scripts, no external references or fonts, a <Code>viewBox</Code> and no fixed
                  width or height, so the slot sizes it.
                </li>
                <li>
                  Decorative: the title and description carry the meaning, so an <Code>img</Code> gets an empty{" "}
                  <Code>alt</Code> and an inline SVG gets <Code>aria-hidden</Code>. Never put information only in the
                  picture.
                </li>
                <li>Shipped with the product as RSSB assets; never loaded from a third-party site.</li>
              </ul>
              <P>How a product places a drawing from the set:</P>
              <SourceBlock path="/components/empty-claims-media.tsx" code={laterCode} />
            </>
          ),
        },
        {
          id: "empty-state-icon",
          title: "Empty states without art",
          description: (
            <>
              An RSSB Icon at 24 in a soft circle the size of the slot: <Code>bg-primary-subtle</Code> with a{" "}
              <Code>text-link</Code> icon for empty and no-results states, <Code>bg-error-subtle</Code> with a{" "}
              <Code>text-error</Code> icon for an error. The circle is decorative; the title says what happened.
            </>
          ),
          content: (
            <>
              <div className="mt-16 grid grid-cols-1 gap-16 md:grid-cols-3">
                {STAND_INS.map((s) => (
                  <figure key={s.id} className="flex flex-col items-center gap-12 rounded-lg border border-default bg-surface p-24 text-center">
                    <span aria-hidden="true" className={`flex size-empty-state-media items-center justify-center rounded-full ${s.circle}`}>
                      <Icon name={s.icon} size={24} />
                    </span>
                    <figcaption className="text-caption-regular text-secondary">{s.label}</figcaption>
                  </figure>
                ))}
              </div>
              <SourceBlock path="/components/no-claims-media.tsx" code={standInCode} />
            </>
          ),
        },
      ]}
    />
  );
}
