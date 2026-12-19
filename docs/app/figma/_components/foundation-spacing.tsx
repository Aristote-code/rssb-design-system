/**
 * Spacing's Figma documentation page, from tokens/tokens.json (every spacing and size token, the
 * breakpoints and the stacking order, each with its value and usage), the live /foundations/spacing
 * page (its lead, how it groups the tokens and its words for each group, the usage words and code)
 * and DESIGN.md "Spacing and layout" and "Size parity" (role table, rules, Do / Don't pairs).
 * Every bar is named "<token> bar", so the binding script binds its width to the token's variable
 * in Figma. No dark twin: spacing has no colour of its own.
 */
import { Block, CodeBlock, Frame, HeroFrame, LEAD, type DocSpec, type Feature } from "../_lib/frames";
import { DesignBlocks, Mono, PairList, Para, RuleList, SizeBar, TokenRows, type FoundationFrame, type TokenItem } from "../_lib/foundation";
import { designSection, siteCode, siteLead, siteRegex, siteSection, siteUsage } from "../_lib/site";
import { rssb } from "@/lib/rssb";

export const NAME = "Spacing";
export const PAGE = "/foundations/spacing";
export const FRAMES: FoundationFrame[] = [
  { slug: "overview", title: "Overview", tag: "Foundation" },
  { slug: "scale", title: "Spacing scale", tag: "Tokens" },
  { slug: "controls", title: "Control and button sizes", tag: "Tokens" },
  { slug: "components", title: "Component sizes", tag: "Tokens" },
  { slug: "screens", title: "Breakpoints and stacking order", tag: "Tokens" },
  { slug: "usage", title: "Using spacing", tag: "Guidelines" },
  { slug: "footer", title: "Footer", tag: "Foundation" },
];

const ID = "spacing";

type Tokens = { tokens: TokenItem[] };
const source = () => rssb() as unknown as { spacing: Tokens; breakpoint?: Tokens; layer?: Tokens };

/** The tokens as the site's page groups them; sizes the page does not show are kept in a group of their own. */
function groups() {
  const all = source().spacing.tokens;
  const component = siteRegex(ID, "COMPONENT");
  const scale = all.filter((t) => t.name.startsWith("space-"));
  const button = all.filter((t) => t.name.startsWith("button-"));
  const control = all.filter((t) => t.name.startsWith("control-"));
  const comp = all.filter((t) => component.test(t.name));
  const shown = new Set([...scale, ...button, ...control, ...comp]);
  return { scale, button, control, component: comp, other: all.filter((t) => !shown.has(t)) };
}

const bar = (t: TokenItem) => <SizeBar token={t.name} className="h-16 max-w-full bg-primary" />;

/* ---------- 01 overview ---------- */

function ScaleSpecimen() {
  const steps = groups().scale.filter((t) => parseFloat(t.value) > 0);
  return (
    <div className="flex w-full flex-col gap-12 rounded-xl bg-subtle p-32">
      {steps.map((t) => (
        <div key={t.name} className="flex items-center gap-16">
          <Mono className="w-[calc(var(--rssb-space-64)_+_var(--rssb-space-16))] shrink-0 text-muted">{t.name}</Mono>
          <SizeBar token={t.name} className="h-12 bg-primary" />
        </div>
      ))}
    </div>
  );
}

function features(): Feature[] {
  const g = groups();
  const bp = source().breakpoint?.tokens ?? [];
  const layers = source().layer?.tokens ?? [];
  return [
    { icon: "category", value: String(g.scale.length), title: "spacing steps", detail: `${g.scale.map((t) => parseFloat(t.value)).join(", ")}.` },
    { icon: "maximize", value: String(g.control.length), title: "control heights", detail: g.control.map((t) => `${t.name.replace(/^control-|-height$/g, "")} ${parseFloat(t.value)}`).join(", ") + "." },
    { icon: "setting-2", value: String(source().spacing.tokens.length), title: "spacing and size tokens", detail: `With ${bp.length} breakpoints and ${layers.length} stacking layers.` },
  ];
}

/* ---------- the page ---------- */

export function Doc({ spec }: { spec: DocSpec }) {
  const g = groups();
  const s = (id: string) => siteSection(ID, id);
  const spacing = designSection("Spacing and layout");
  const parity = designSection("Size parity");
  return (
    <>
      <HeroFrame spec={spec} groupTitle="Foundations" crumbs={["Foundations"]} description={[siteLead(ID), ...spacing.intro]} art={<ScaleSpecimen />} glance={features()} />

      <Frame slug="scale" spec={spec} lead={s("scale").description}>
        <TokenRows items={g.scale} visual={bar} />
      </Frame>

      <Frame slug="controls" spec={spec} lead={parity.intro[0]}>
        <Block title={s("control-heights").title} lead={s("control-heights").description}>
          <TokenRows items={g.control} visual={bar} />
        </Block>
        <Block title={s("button-sizes").title} lead={s("button-sizes").description}>
          <TokenRows items={g.button} visual={bar} />
        </Block>
      </Frame>

      <Frame slug="components" spec={spec} lead={s("component-sizes").description}>
        <Block title={s("component-sizes").title}>
          <TokenRows items={g.component} visual={bar} />
        </Block>
        {g.other.length ? (
          <Block title="Other sizes" lead={`The ${g.other.length} sizes in tokens.json that the spacing page does not list.`}>
            <TokenRows items={g.other} visual={bar} />
          </Block>
        ) : null}
      </Frame>

      <Frame slug="screens" spec={spec} lead={siteLead(ID)}>
        <Block title={s("breakpoints").title} lead={s("breakpoints").description}>
          <TokenRows items={source().breakpoint?.tokens ?? []} />
        </Block>
        <Block title={s("stacking").title} lead={s("stacking").description}>
          <TokenRows items={source().layer?.tokens ?? []} />
        </Block>
      </Frame>

      <Frame slug="usage" spec={spec} lead={spacing.intro[0]}>
        <Block title="How to use a step">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {siteUsage(ID).map((p) => (
              <Para key={p}>{p}</Para>
            ))}
          </div>
          <CodeBlock code={siteCode(ID, "usageCode")} />
        </Block>
        <DesignBlocks design={spacing} tableTitles={["Which step for which gap"]} />
        <Block title="Size parity: the rules" lead={`${parity.rules.length} ${parity.rules.length === 1 ? "rule" : "rules"} from the RSSB design rules.`}>
          <RuleList rules={parity.rules} />
        </Block>
        <Block title="Size parity: don't and do">
          <PairList pairs={parity.pairs} />
        </Block>
      </Frame>
    </>
  );
}
