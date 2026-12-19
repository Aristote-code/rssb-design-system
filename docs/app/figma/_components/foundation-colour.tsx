/**
 * Colour's Figma documentation page, from tokens/tokens.json (every colour token, its light and
 * dark value, its usage note), the live /foundations/colour page (its lead, section titles and
 * descriptions), DESIGN.md "Colour" (the role table, rules and Do / Don't pairs) and
 * tokens/figma.json (Same as Figma). Every swatch is named "<token> swatch", so the binding script
 * binds it to its own variable in Figma. Frames 03 and 04 are the same grid in the light and the
 * dark theme: the pair the dark check compares.
 */
import { Block, Fill, Frame, HeroFrame, LEAD, rows, type DocSpec, type Feature } from "../_lib/frames";
import { ColourSwatch, DesignBlocks, Line, Mono, Para, Rows, type FoundationFrame } from "../_lib/foundation";
import { designSection, mdText, siteCode, siteLead, siteSection, siteUsage } from "../_lib/site";
import { figmaKept, figmaParity, type ParityRow } from "@/lib/figma-parity";
import { aliasOf, contrastResults, hexOf, primitives, rssb, semantic, usageText, type ColourToken, type Theme } from "@/lib/rssb";

export const NAME = "Colour";
export const PAGE = "/foundations/colour";
export const FRAMES: FoundationFrame[] = [
  { slug: "overview", title: "Overview", tag: "Foundation" },
  { slug: "palette", title: "Palette", tag: "Primitives" },
  { slug: "semantic", title: "Semantic tokens", tag: "Tokens" },
  { slug: "semantic-dark", title: "Semantic tokens on the dark theme", tag: "Tokens" },
  { slug: "usage", title: "Using colour", tag: "Guidelines" },
  { slug: "contrast", title: "Contrast", tag: "Accessibility" },
  { slug: "same-as-figma", title: "Same as Figma", tag: "Parity" },
  { slug: "footer", title: "Footer", tag: "Foundation" },
];

const ID = "colour";

/* The palette's families, in the site's order; chart colours are in tokens.json but not on the site's page. */
const FAMILIES: { id: string; prefixes: string[] }[] = [
  { id: "primary", prefixes: ["primary"] },
  { id: "neutral", prefixes: ["neutral"] },
  { id: "error", prefixes: ["error"] },
  { id: "warning", prefixes: ["warning"] },
  { id: "success", prefixes: ["success"] },
  { id: "base-and-brand", prefixes: ["white", "brand"] },
  { id: "disabled", prefixes: ["disabled"] },
  { id: "chart", prefixes: ["chart"] },
];
const familyTokens = (f: { prefixes: string[] }) => f.prefixes.flatMap((p) => primitives(p));
/* A family the site's page does not show (chart) is titled from its prefix and has no lead of its own. */
const familyText = (id: string) => {
  try {
    return siteSection(ID, id);
  } catch {
    return { title: id.charAt(0).toUpperCase() + id.slice(1), description: "" };
  }
};

/* The semantic groups, as the site's page groups them. */
const GROUPS: { title: string; prefixes: string[] }[] = [
  { title: "Text", prefixes: ["text"] },
  { title: "Backgrounds", prefixes: ["bg"] },
  { title: "Borders and icons", prefixes: ["border", "icon"] },
];

/** The site's lead without its last sentence about the page itself ("Select a value to copy it."). */
const lead = () => siteLead(ID).replace(/\s*Select a value to copy it\.?$/, "");

/** A usage note as people read it: no code ticks, and a full stop where the surfaces list was taken off. */
const note = (usage: string) => mdText(usage).replace(/[,;]$/, ".");

/* ---------- 01 overview ---------- */

function PaletteSpecimen() {
  return (
    <div className="flex w-full flex-col gap-12 rounded-xl bg-subtle p-32">
      {FAMILIES.map((f) => (
        <div key={f.id} className="flex gap-4">
          {familyTokens(f).map((t) => (
            <ColourSwatch key={t.name} token={t.name} className="h-32 min-w-0 flex-1 rounded-sm" />
          ))}
        </div>
      ))}
    </div>
  );
}

function features(): Feature[] {
  const prim = FAMILIES.flatMap(familyTokens);
  const sem = GROUPS.flatMap((g) => g.prefixes.flatMap((p) => semantic(p)));
  const themes = rssb().color.themes;
  const checks = contrastResults();
  const pass = checks.filter((c) => [...c.light, ...c.dark].every((x) => x.r >= c.min)).length;
  return [
    { icon: "category", value: String(prim.length), title: "primitive colours", detail: `In ${FAMILIES.length} families: ${FAMILIES.map((f) => familyText(f.id).title).join(", ")}.` },
    { icon: "setting-2", value: String(sem.length), title: "semantic tokens", detail: GROUPS.map((g) => `${g.title} ${g.prefixes.reduce((n, p) => n + semantic(p).length, 0)}`).join(", ") + "." },
    { icon: "eye", value: String(themes.length), title: "themes", detail: `${themes.map((t) => t.name).join(" and ")}: each semantic token points at a primitive in each.` },
    { icon: "tick-circle", value: `${pass} of ${checks.length}`, title: "contrast checks pass", detail: "Text tokens at 4.5:1, focus rings, icons and state edges at 3:1, on every surface their usage names." },
  ];
}

/* ---------- 02 palette ---------- */

function PrimitiveCard({ t }: { t: ColourToken }) {
  return (
    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-12">
      <ColourSwatch token={t.name} />
      <div className="flex flex-col gap-4">
        <span className="flex items-baseline justify-between gap-8">
          <Mono>{t.name}</Mono>
          <Mono className="text-muted">{t.value.light}</Mono>
        </span>
        <span className="text-caption-regular text-secondary">{note(t.usage)}</span>
      </div>
    </div>
  );
}

/* ---------- 03 and 04 semantic tokens ---------- */

function SemanticCard({ t, theme }: { t: ColourToken; theme: Theme }) {
  const alias = aliasOf(t.name, theme);
  return (
    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-12">
      <ColourSwatch token={t.name} className="h-48 w-full rounded-lg" />
      <div className="flex flex-col gap-4">
        <Mono>{t.name}</Mono>
        <Mono className="text-muted">{alias ? `${alias} · ${hexOf(t.name, theme)}` : hexOf(t.name, theme)}</Mono>
        <span className="text-caption-regular text-secondary">{note(usageText(t.usage))}</span>
      </div>
    </div>
  );
}

function SemanticFrame({ spec, theme }: { spec: DocSpec; theme: Theme }) {
  const s = siteSection(ID, "semantic");
  return (
    <Frame
      slug={theme === "dark" ? "semantic-dark" : "semantic"}
      spec={spec}
      theme={theme === "dark" ? "dark" : undefined}
      lead={theme === "dark" ? "The same tokens on the dark theme: each card shows the primitive the token points at there." : s.description}
    >
      {GROUPS.map((g) => {
        const list = g.prefixes.flatMap((p) => semantic(p));
        return (
          <Block key={g.title} title={g.title} lead={`${list.length} tokens.`}>
            <div className="flex flex-col gap-40">
              {rows(list, 4).map((line) => (
                <div key={line[0].name} className="flex gap-24">
                  {line.map((t) => (
                    <SemanticCard key={t.name} t={t} theme={theme} />
                  ))}
                  <Fill count={4 - line.length} />
                </div>
              ))}
            </div>
          </Block>
        );
      })}
    </Frame>
  );
}

/* ---------- 06 contrast ---------- */

const fmt = (r: number) => `${r.toFixed(2)}:1`;
function Lowest({ list, min }: { list: { bg: string; r: number }[]; min: number }) {
  const low = list.reduce((a, b) => (b.r < a.r ? b : a));
  const fails = list.filter((x) => x.r < min).length;
  return (
    <>
      <span className="text-content-regular text-primary">
        {fmt(low.r)} on <Mono>{low.bg}</Mono>
      </span>
      <span className="text-caption-regular text-muted">{fails ? `${fails} below ${min}:1` : `all ${list.length} pass`}</span>
    </>
  );
}

/* ---------- 07 same as Figma ---------- */

const W = { token: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0", value: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0", why: "min-w-0 flex-1" };
function ParityTable({ list }: { list: ParityRow[] }) {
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
          <Line key="t">
            <ColourSwatch token={r.token} className="size-icon-20 rounded-sm" />
            <Mono>{r.token}</Mono>
          </Line>,
          <Line key="o">
            <Mono>{r.ours}</Mono>
          </Line>,
          r.same ? (
            <span key="f">The same</span>
          ) : (
            <Line key="f">
              <Mono>{r.figma}</Mono>
            </Line>
          ),
          <span key="w">{r.why}</span>,
        ][i]
      }
    />
  );
}

/* ---------- the page ---------- */

export function Doc({ spec }: { spec: DocSpec }) {
  const design = designSection("Colour");
  const contrast = siteSection(ID, "contrast");
  const parity = siteSection(ID, "same-as-figma");
  const kept = siteSection(ID, "kept");
  return (
    <>
      <HeroFrame spec={spec} groupTitle="Foundations" crumbs={["Foundations"]} description={[lead(), ...design.intro]} art={<PaletteSpecimen />} glance={features()} />

      <Frame slug="palette" spec={spec} lead="The primitives semantic tokens point at. Product UI never names them; they are here so a designer can see what each semantic token resolves to.">
        {FAMILIES.map((f) => {
          const text = familyText(f.id);
          const list = familyTokens(f);
          return (
            <Block key={f.id} title={text.title} lead={text.description || undefined}>
              <div className="flex flex-col gap-40">
                {rows(list, 4).map((line) => (
                  <div key={line[0].name} className="flex gap-24">
                    {line.map((t) => (
                      <PrimitiveCard key={t.name} t={t} />
                    ))}
                    <Fill count={4 - line.length} />
                  </div>
                ))}
              </div>
            </Block>
          );
        })}
      </Frame>

      <SemanticFrame spec={spec} theme="light" />
      <SemanticFrame spec={spec} theme="dark" />

      <Frame slug="usage" spec={spec} lead={design.intro[0]}>
        <Block title="How to use a token">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {siteUsage(ID).map((p) => (
              <Para key={p}>{p}</Para>
            ))}
          </div>
        </Block>
        <DesignBlocks design={design} code={[{ title: "In code", lead: "In a component, read the custom properties.", code: siteCode(ID, "usageCode") }]} />
      </Frame>

      <Frame slug="contrast" spec={spec} lead={contrast.description}>
        <Rows
          columns={[
            { title: "Token", className: W.token },
            { title: "Minimum", className: "w-[calc(var(--rssb-space-64)_*_2)] shrink-0" },
            { title: "Light: lowest", className: W.value },
            { title: "Dark: lowest", className: W.value },
            { title: "Surfaces", className: "min-w-0 flex-1" },
          ]}
          items={contrastResults()}
          rowKey={(p) => p.fg}
          cell={(p, i) =>
            [
              <Line key="t">
                <ColourSwatch token={p.fg} className="size-icon-20 rounded-sm" />
                <Mono>{p.fg}</Mono>
              </Line>,
              <span key="m">{p.kind === "text" ? "4.5:1 text" : "3:1 mark"}</span>,
              <Lowest key="l" list={p.light} min={p.min} />,
              <Lowest key="d" list={p.dark} min={p.min} />,
              <span key="s">{p.light.length}</span>,
            ][i]
          }
        />
      </Frame>

      <Frame slug="same-as-figma" spec={spec} lead={parity.description}>
        <Block title="Colour">
          <ParityTable list={figmaParity("colour")} />
        </Block>
        <Block title="Edges">
          <ParityTable list={figmaParity("border")} />
        </Block>
        <Block title={kept.title} lead={kept.description}>
          <Rows
            columns={[
              { title: "In Figma", className: "w-[calc(var(--rssb-space-64)_*_6)] shrink-0" },
              { title: "Instead", className: W.value },
              { title: "Why", className: W.why },
            ]}
            items={figmaKept()}
            rowKey={(k) => k.figma}
            cell={(k, i) =>
              [
                <Line key="f">
                  <Mono>{k.figma}</Mono>
                </Line>,
                <Line key="i">
                  <Mono>{k.instead}</Mono>
                </Line>,
                <span key="w">{k.why}</span>,
              ][i]
            }
          />
        </Block>
      </Frame>
    </>
  );
}

