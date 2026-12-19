/**
 * Typography's Figma documentation page, from tokens/tokens.json (the typefaces, their family
 * stacks and weights, every text style with its size, line height, weight and usage), the live
 * /foundations/typography page (its lead, the typeface and group words, the usage words and code,
 * the sample text of each size) and DESIGN.md "Type" (the role table, rules and Do / Don't pairs).
 * Every specimen is named "<style> sample", so the binding script gives its text the style's text
 * style in Figma. No dark twin: type has no colour of its own.
 */
import { Block, CodeBlock, Frame, HeroFrame, LEAD, type DocSpec, type Feature } from "../_lib/frames";
import { DesignBlocks, Mono, Para, TextSample, type FoundationFrame } from "../_lib/foundation";
import { designSection, siteCode, siteLead, siteRecordText, siteSection, siteUsage } from "../_lib/site";
import { sample } from "@/components/docs/TypeSpecimens";
import { rssb, type TextStyle, type TypeGroup } from "@/lib/rssb";

export const NAME = "Typography";
export const PAGE = "/foundations/typography";
export const FRAMES: FoundationFrame[] = [
  { slug: "overview", title: "Overview", tag: "Foundation" },
  { slug: "typefaces", title: "Typefaces", tag: "Fonts" },
  { slug: "styles", title: "Text styles", tag: "Tokens" },
  { slug: "usage", title: "Using type", tag: "Guidelines" },
  { slug: "footer", title: "Footer", tag: "Foundation" },
];

const ID = "typography";
const WEIGHT: Record<number, string> = { 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold" };
const px = (v: string) => String(parseFloat(v));
const metrics = (s: TextStyle) => `${px(s.fontSize)}/${px(s.lineHeight)} · ${WEIGHT[s.fontWeight] ?? s.fontWeight} ${s.fontWeight}`;
/* The family token of each typeface, in the order tokens.json lists them. */
const familyKey = (i: number) => Object.keys(rssb().type.families)[i];

/* ---------- 01 overview ---------- */

function TypeSpecimen() {
  const styles = ["heading-1", "feature-bold", "content-regular"];
  const all = rssb().type.groups.flatMap((g) => g.styles);
  return (
    <div className="flex w-full flex-col gap-24 rounded-xl bg-subtle p-32">
      {styles.map((name) => {
        const s = all.find((x) => x.name === name)!;
        return (
          <div key={name} className="flex flex-col gap-4">
            <Mono className="text-muted">
              {name} · {metrics(s)}
            </Mono>
            <TextSample style={name}>{sample(parseFloat(s.fontSize))}</TextSample>
          </div>
        );
      })}
    </div>
  );
}

function features(): Feature[] {
  const { fonts, groups } = rssb().type;
  const styles = groups.flatMap((g) => g.styles);
  const sans = fonts[0];
  return [
    { icon: "text-bold", value: String(styles.length), title: "text styles", detail: `In ${groups.length} groups: ${groups.map((g) => `${g.name} ${g.styles.length}`).join(", ")}.` },
    { icon: "category", value: String(fonts.length), title: "typefaces", detail: `${fonts.map((f) => f.family).join(", ")}.` },
    { icon: "setting-2", value: String(sans.weights.length), title: `weights of ${sans.family}`, detail: `${sans.weights.map((w) => `${WEIGHT[w]} ${w}`).join(", ")}.` },
  ];
}

/* ---------- 02 typefaces ---------- */

function TypefaceCard({ i }: { i: number }) {
  const f = rssb().type.fonts[i];
  const key = familyKey(i);
  return (
    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-24 rounded-xl border border-solid border-default p-32">
      <div className="flex flex-col gap-8">
        <span className="text-feature-bold text-primary">{f.family}</span>
        <Mono className="text-muted">
          font-{key}: {rssb().type.families[key]}
        </Mono>
      </div>
      <div className="flex flex-col gap-8">
        {f.weights.map((w) => (
          <p key={w} className="m-0 text-feature-standard text-primary" style={{ fontFamily: `var(--rssb-font-${key})`, fontWeight: w }}>
            {WEIGHT[w]} {w} · Aa Bb 0123
          </p>
        ))}
      </div>
      <div className="flex flex-col gap-8">
        <span className="text-content-regular text-secondary">{f.usage}</span>
        <span className="text-caption-regular text-muted">{f.source}</span>
      </div>
    </div>
  );
}

/* ---------- 03 text styles ---------- */

function StyleRow({ s, family }: { s: TextStyle; family: string }) {
  return (
    <div className="flex items-start gap-48 border-t border-solid border-default py-32">
      <div className="flex w-[calc(var(--rssb-space-64)_*_5)] shrink-0 flex-col gap-8">
        <Mono>{s.name}</Mono>
        <Mono className="text-muted">{metrics(s)}</Mono>
        <span className="text-caption-regular text-secondary">{s.usage}</span>
      </div>
      <div className="flex min-w-0 flex-1">
        <TextSample style={s.name} family={family}>
          {sample(parseFloat(s.fontSize))}
        </TextSample>
      </div>
    </div>
  );
}

function GroupBlock({ g, intro }: { g: TypeGroup; intro: string }) {
  return (
    <Block title={g.name} lead={`${intro} ${g.styles.length} styles.`}>
      <div className="flex flex-col">
        {g.styles.map((s) => (
          <StyleRow key={s.name} s={s} family={g.family} />
        ))}
      </div>
    </Block>
  );
}

/* ---------- the page ---------- */

export function Doc({ spec }: { spec: DocSpec }) {
  const design = designSection("Type");
  const typeface = siteSection(ID, "typeface");
  const intro = siteRecordText(ID, "INTRO");
  const fonts = rssb().type.fonts;
  return (
    <>
      <HeroFrame spec={spec} groupTitle="Foundations" crumbs={["Foundations"]} description={[siteLead(ID), ...design.intro]} art={<TypeSpecimen />} glance={features()} />

      <Frame slug="typefaces" spec={spec} lead={typeface.description}>
        <div className="flex gap-32">
          {fonts.map((f, i) => (
            <TypefaceCard key={f.name} i={i} />
          ))}
        </div>
      </Frame>

      <Frame slug="styles" spec={spec} lead={siteLead(ID)}>
        {rssb().type.groups.map((g) => (
          <GroupBlock key={g.name} g={g} intro={intro[g.name] ?? ""} />
        ))}
      </Frame>

      <Frame slug="usage" spec={spec} lead={design.intro[0]}>
        <Block title="How to use a style">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {siteUsage(ID).map((p) => (
              <Para key={p}>{p}</Para>
            ))}
          </div>
          <CodeBlock code={siteCode(ID, "usageCode")} />
        </Block>
        <DesignBlocks design={design} tableTitles={["Which style for which role"]} />
      </Frame>
    </>
  );
}
