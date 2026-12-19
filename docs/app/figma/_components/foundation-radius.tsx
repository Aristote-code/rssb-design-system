/**
 * Radius's Figma documentation page, from tokens/tokens.json (every radius token and the border
 * widths, each with its value and usage), the live /foundations/radius page (its lead, how it groups
 * the tokens and its words for each group, the usage words and code), DESIGN.md "Radius" (role
 * table, rule and Do / Don't pair) and tokens/figma.json (Same as Figma). Every square is named
 * "<token> corner", so the binding script binds its four corner radii to the token's variable in
 * Figma. No dark twin: radius has no colour of its own.
 */
import { Block, CodeBlock, Frame, HeroFrame, LEAD, type DocSpec, type Feature } from "../_lib/frames";
import { DesignBlocks, Line, Mono, Para, RadiusCorner, Rows, TokenRows, type FoundationFrame, type TokenItem } from "../_lib/foundation";
import { designSection, siteCode, siteLead, siteSection, siteUsage } from "../_lib/site";
import { figmaParity } from "@/lib/figma-parity";
import { rssb } from "@/lib/rssb";

export const NAME = "Radius";
export const PAGE = "/foundations/radius";
export const FRAMES: FoundationFrame[] = [
  { slug: "overview", title: "Overview", tag: "Foundation" },
  { slug: "scale", title: "Radius scale", tag: "Tokens" },
  { slug: "borders", title: "Border widths", tag: "Tokens" },
  { slug: "usage", title: "Using radius", tag: "Guidelines" },
  { slug: "same-as-figma", title: "Same as Figma", tag: "Parity" },
  { slug: "footer", title: "Footer", tag: "Foundation" },
];

const ID = "radius";

type Tokens = { tokens: TokenItem[] };
const source = () => rssb() as unknown as { radius: Tokens; border?: Tokens };
/** As the site's page groups them: the scale (radius-*), then the component radii. */
const scale = () => source().radius.tokens.filter((t) => t.name.startsWith("radius-"));
const component = () => source().radius.tokens.filter((t) => !t.name.startsWith("radius-"));
const corner = (t: TokenItem) => <RadiusCorner token={t.name} />;

/* ---------- 01 overview ---------- */

function CornerSpecimen() {
  return (
    <div className="flex w-full items-end justify-between gap-16 rounded-xl bg-subtle p-32">
      {scale().map((t) => (
        <div key={t.name} className="flex flex-col items-center gap-12">
          <RadiusCorner token={t.name} />
          <Mono className="text-muted">{t.name}</Mono>
        </div>
      ))}
    </div>
  );
}

function features(): Feature[] {
  const s = scale();
  const borders = source().border?.tokens ?? [];
  return [
    { icon: "category", value: String(s.length), title: "corner radii", detail: `${s.map((t) => `${t.name.replace("radius-", "")} ${parseFloat(t.value)}`).join(", ")}.` },
    { icon: "setting-2", value: String(component().length), title: "component radii", detail: `${component().map((t) => t.name).join(", ")}.` },
    { icon: "maximize", value: String(borders.length), title: "border widths", detail: `${borders.map((t) => `${t.name} ${parseFloat(t.value)}`).join(", ")}.` },
  ];
}

/* ---------- the page ---------- */

export function Doc({ spec }: { spec: DocSpec }) {
  const design = designSection("Radius");
  const s = (id: string) => siteSection(ID, id);
  const parity = s("same-as-figma");
  const W = "w-[calc(var(--rssb-space-64)_*_3)] shrink-0";
  return (
    <>
      <HeroFrame spec={spec} groupTitle="Foundations" crumbs={["Foundations"]} description={[siteLead(ID), ...design.intro]} art={<CornerSpecimen />} glance={features()} />

      <Frame slug="scale" spec={spec} lead={siteLead(ID)}>
        <Block title={s("scale").title} lead={s("scale").description}>
          <TokenRows items={scale()} visual={corner} />
        </Block>
        <Block title={s("button-radius").title} lead={s("button-radius").description}>
          <TokenRows items={component()} visual={corner} />
        </Block>
      </Frame>

      <Frame slug="borders" spec={spec} lead="The stroke widths of controls, the focus ring and the rim. They live in Figma's Radius and border collection beside the radii; the site's radius page does not list them.">
        <TokenRows items={source().border?.tokens ?? []} />
      </Frame>

      <Frame slug="usage" spec={spec} lead={design.intro[0]}>
        <Block title="How to use a radius">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {siteUsage(ID).map((p) => (
              <Para key={p}>{p}</Para>
            ))}
          </div>
          <CodeBlock code={siteCode(ID, "usageCode")} />
        </Block>
        <DesignBlocks design={design} tableTitles={["Which radius for which surface"]} />
      </Frame>

      <Frame slug="same-as-figma" spec={spec} lead={parity.description}>
        <Rows
          columns={[
            { title: "Token", className: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0" },
            { title: "Ours", className: W },
            { title: "Figma", className: W },
            { title: "Same or why not", className: "min-w-0 flex-1" },
          ]}
          items={figmaParity("radius")}
          rowKey={(r) => r.token}
          cell={(r, i) =>
            [
              <Line key="t">
                <RadiusCorner token={r.token} className="size-avatar-40" />
                <Mono>{r.token}</Mono>
              </Line>,
              <Line key="o">
                <Mono>{r.ours}</Mono>
              </Line>,
              <Line key="f">
                <Mono>{r.figma}</Mono>
              </Line>,
              <span key="w">{r.why}</span>,
            ][i]
          }
        />
      </Frame>
    </>
  );
}
