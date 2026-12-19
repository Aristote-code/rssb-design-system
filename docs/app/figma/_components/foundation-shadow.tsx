/**
 * Shadow's Figma documentation page, from tokens/tokens.json (every shadow token with its light and
 * dark value and its usage, the scrim blur), the live /foundations/shadow page (its lead, its words
 * for the shadows, the scrim and Same as Figma, the usage words and code), DESIGN.md "Elevation"
 * (the levels table, the rules and the Do / Don't pair) and tokens/figma.json (Same as Figma).
 * Every card is named "<token> card", so the binding script gives it its effect style in Figma; in
 * the dark frame only the focus ring's style follows the theme, so the other dark cards keep their
 * drawn dark shadow. Frames 02 and 03 are the same cards in the light and the dark theme: the pair
 * the dark check compares.
 */
import { Block, CodeBlock, Fill, Frame, HeroFrame, LEAD, rows, type DocSpec, type Feature } from "../_lib/frames";
import { DesignBlocks, Line, MdText, Mono, Para, Rows, ShadowCard, TokenRows, type FoundationFrame, type TokenItem } from "../_lib/foundation";
import { designSection, siteCode, siteLead, siteSection, siteUsage } from "../_lib/site";
import { figmaParity, type ParityRow } from "@/lib/figma-parity";
import { rssb, shadowValue, type ShadowToken, type Theme } from "@/lib/rssb";

export const NAME = "Shadow";
export const PAGE = "/foundations/shadow";
export const FRAMES: FoundationFrame[] = [
  { slug: "overview", title: "Overview", tag: "Foundation" },
  { slug: "shadows", title: "Shadows", tag: "Tokens" },
  { slug: "shadows-dark", title: "Shadows on the dark theme", tag: "Tokens" },
  { slug: "scrim", title: "Scrim", tag: "Tokens" },
  { slug: "usage", title: "Using shadow", tag: "Guidelines" },
  { slug: "same-as-figma", title: "Same as Figma", tag: "Parity" },
  { slug: "footer", title: "Footer", tag: "Foundation" },
];

const ID = "shadow";

const tokens = () => rssb().shadow.tokens;
const blurs = () => ((rssb() as unknown as { blur?: { tokens: TokenItem[] } }).blur?.tokens ?? []) as TokenItem[];
const changes = () => tokens().filter((t) => shadowValue(t, "dark") !== shadowValue(t, "light"));
/** The first sentence of a usage note, for a short line under a name. */
const firstSentence = (s: string) => s.split(/(?<=\.)\s/)[0].replace(/`/g, "");

/* ---------- 01 overview ---------- */

function ShadowSpecimen() {
  const shown = ["shadow-control", "shadow-subtle", "shadow-float", "shadow-focus-ring"];
  return (
    <div className="flex w-full flex-col gap-32 rounded-xl bg-subtle p-32">
      {rows(shown, 2).map((line) => (
        <div key={line[0]} className="flex gap-32">
          {line.map((name) => (
            <div key={name} className="flex min-w-0 flex-1 basis-0 flex-col gap-12">
              <ShadowCard token={name} className="h-64 w-full rounded-lg" />
              <Mono className="text-muted">{name}</Mono>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function features(): Feature[] {
  const list = tokens();
  const kept = list.filter((t) => !changes().includes(t));
  const blur = blurs()[0];
  return [
    { icon: "category", value: String(list.length), title: "shadow tokens", detail: `${list.map((t) => t.name.replace("shadow-", "")).join(", ")}.` },
    { icon: "eye", value: String(changes().length), title: "change on the dark theme", detail: `${kept.map((t) => t.name).join(", ")} ${kept.length === 1 ? "keeps its" : "keep their"} value.` },
    { icon: "maximize", value: blur ? String(parseFloat(blur.value)) : "0", title: "scrim blur", detail: blur ? firstSentence(blur.usage) : "" },
  ];
}

/* ---------- 02 and 03 the shadows ---------- */

/** A shadow value, one layer to a line. */
function Layers({ value, className }: { value: string; className: string }) {
  return (
    <div className="flex flex-col gap-4">
      {value.split(/,\s*(?=-?\d)/).map((layer) => (
        <Mono key={layer} className={className}>
          {layer}
        </Mono>
      ))}
    </div>
  );
}

function ShadowTile({ t, theme }: { t: ShadowToken; theme: Theme }) {
  return (
    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-16">
      <div className="flex rounded-xl bg-subtle p-24">
        <ShadowCard token={t.name} className="h-64 w-full rounded-lg" />
      </div>
      <div className="flex flex-col gap-8">
        <Mono>{t.name}</Mono>
        <Layers value={shadowValue(t, theme)} className="text-muted" />
        <MdText md={t.usage} className="text-caption-regular text-secondary" />
      </div>
    </div>
  );
}

function ShadowsFrame({ spec, theme }: { spec: DocSpec; theme: Theme }) {
  const s = siteSection(ID, "scale");
  const kept = tokens().filter((t) => !changes().includes(t)).map((t) => t.name);
  const darkLead = `The same shadows on the dark theme: ${changes().length} of them take a dark value there; ${kept.join(", ")} ${kept.length === 1 ? "keeps its" : "keep theirs"}.`;
  return (
    <Frame
      slug={theme === "dark" ? "shadows-dark" : "shadows"}
      spec={spec}
      theme={theme === "dark" ? "dark" : undefined}
      lead={theme === "dark" ? darkLead : s.description}
    >
      <div className="flex flex-col gap-48">
        {rows(tokens(), 3).map((line) => (
          <div key={line[0].name} className="flex gap-32">
            {line.map((t) => (
              <ShadowTile key={t.name} t={t} theme={theme} />
            ))}
            <Fill count={3 - line.length} />
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ---------- 04 scrim ---------- */

/** The scrim over the page, holding a dialog: the layer is named "scrim-blur card" (its blur style in
    Figma), the dialog "shadow-float card" (its shadow style). */
function ScrimSpecimen() {
  return (
    <div role="img" aria-label="scrim-blur card" className="flex w-full items-center justify-center rounded-xl bg-scrim p-64 backdrop-blur-scrim">
      <div role="img" aria-label="shadow-float card" className="flex w-[calc(var(--rssb-space-64)_*_6)] flex-col gap-12 rounded-lg bg-raised p-24 shadow-float">
        <Mono>bg-raised</Mono>
        <Mono className="text-muted">shadow-float, radius-lg</Mono>
      </div>
    </div>
  );
}

/* ---------- 06 same as Figma ---------- */

const W = { token: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0", value: "min-w-0 flex-1", why: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0" };
function ParityTable({ list, card }: { list: ParityRow[]; card: boolean }) {
  return (
    <Rows
      columns={[
        { title: "Token", className: W.token },
        { title: "Ours", className: W.value },
        { title: "Figma", className: W.value },
        { title: "Same or why not", className: W.why },
      ]}
      items={list}
      rowKey={(r) => r.token}
      cell={(r, i) =>
        [
          <div key="t" className="flex flex-col gap-12">
            <Line>
              <Mono>{r.token}</Mono>
            </Line>
            {card ? (
              <div className="flex rounded-lg bg-subtle p-12">
                <ShadowCard token={r.token} className="h-32 w-full rounded-md" />
              </div>
            ) : null}
          </div>,
          <Line key="o">
            <Mono className="break-all text-primary">{r.ours}</Mono>
          </Line>,
          <Line key="f">
            <Mono className="break-all text-primary">{r.figma}</Mono>
          </Line>,
          <span key="w">{r.why}</span>,
        ][i]
      }
    />
  );
}

/** The captions the site gives its two parity tables. */
function parityCaptions(content: string) {
  return [...content.matchAll(/<FigmaParityTable family="(\w+)" caption="([^"]+)"/g)].map((m) => ({ family: m[1] as "shadow" | "blur", caption: m[2] }));
}

/* ---------- the page ---------- */

export function Doc({ spec }: { spec: DocSpec }) {
  const design = designSection("Elevation");
  const scrim = siteSection(ID, "scrim");
  const parity = siteSection(ID, "same-as-figma");
  return (
    <>
      <HeroFrame spec={spec} groupTitle="Foundations" crumbs={["Foundations"]} description={[siteLead(ID), ...design.intro]} art={<ShadowSpecimen />} glance={features()} />

      <ShadowsFrame spec={spec} theme="light" />
      <ShadowsFrame spec={spec} theme="dark" />

      <Frame slug="scrim" spec={spec} lead={scrim.description}>
        <div className="flex flex-col gap-48">
          <ScrimSpecimen />
          <TokenRows items={blurs()} />
        </div>
      </Frame>

      <Frame slug="usage" spec={spec} lead={design.intro[0]}>
        <Block title="How to use a shadow">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {siteUsage(ID).map((p) => (
              <Para key={p}>{p}</Para>
            ))}
          </div>
          <CodeBlock code={siteCode(ID, "usageCode")} />
        </Block>
        <DesignBlocks design={design} tableTitles={["Which level for which surface"]} />
      </Frame>

      <Frame slug="same-as-figma" spec={spec} lead={parity.description}>
        {parityCaptions(parity.content).map((p) => (
          <Block key={p.family} title={p.caption}>
            <ParityTable list={figmaParity(p.family)} card={p.family === "shadow"} />
          </Block>
        ))}
      </Frame>
    </>
  );
}
