/**
 * Gradients' Figma documentation page, from tokens/tokens.json (every gradient token, its light
 * and dark value, its easing, the text that sits on it), the live /foundations/gradients page (its
 * lead, each gradient's job, where a gradient goes, the don'ts, the usage words and code),
 * DESIGN.md "Colour" (the gradient rows of the role table and the gradient rule) and
 * tokens/figma.json (Same as Figma). Every swatch is named "<token> swatch", so the binding script
 * gives it its gradient paint style in Figma (the "/ Dark" style in the dark frame). Frames 02 and
 * 03 are the same cards in the light and the dark theme: the pair the dark check compares.
 */
import { Block, CodeBlock, Fill, Frame, HeroFrame, LEAD, rows, type DocSpec, type Feature } from "../_lib/frames";
import { GradientSwatch, Line, Mono, Para, RoleTable, RuleList, Rows, type FoundationFrame } from "../_lib/foundation";
import { designSection, siteCode, siteLead, siteRecord, siteSection, siteUsage } from "../_lib/site";
import { figmaParity, type ParityRow } from "@/lib/figma-parity";
import { rssb, type Theme } from "@/lib/rssb";

export const NAME = "Gradients";
export const PAGE = "/foundations/gradients";
export const FRAMES: FoundationFrame[] = [
  { slug: "overview", title: "Overview", tag: "Foundation" },
  { slug: "gradients", title: "Gradients", tag: "Tokens" },
  { slug: "gradients-dark", title: "Gradients on the dark theme", tag: "Tokens" },
  { slug: "usage", title: "Using gradients", tag: "Guidelines" },
  { slug: "same-as-figma", title: "Same as Figma", tag: "Parity" },
  { slug: "footer", title: "Footer", tag: "Foundation" },
];

const ID = "gradients";

type GradientToken = { name: string; value: Record<Theme, string>; usage: string; text: string[]; marks?: string[]; ease?: { curve: string; extent?: string; end?: string } };
const tokens = () => ((rssb() as unknown as { gradient?: { tokens: GradientToken[] } }).gradient?.tokens ?? []) as GradientToken[];

/** A gradient's job: the site's few words, else the first sentence of its usage note (the site gives the Guide's two none). */
const job = (t: GradientToken) => siteRecord(ID, "JOB")[t.name] ?? `${t.usage.split(/(?<=\.)\s/)[0].replace(/:.*$/, "").replace(/\.$/, "")}.`;
const eased = (t: GradientToken) => (t.ease ? `Eased (${t.ease.curve}${t.ease.extent ? `, to ${t.ease.extent}` : ""}${t.ease.end ? `, ending in ${t.ease.end}` : ""})` : "");
const onBrand = (t: GradientToken) => t.text.includes("text-on-primary");

/* ---------- 01 overview ---------- */

function GradientSpecimen() {
  return (
    <div className="flex w-full flex-col gap-12 rounded-xl bg-subtle p-32">
      {rows(tokens(), 3).map((line) => (
        <div key={line[0].name} className="flex gap-12">
          {line.map((t) => (
            <GradientSwatch key={t.name} token={t.name} className="h-64 min-w-0 flex-1 rounded-md" />
          ))}
          <Fill count={3 - line.length} />
        </div>
      ))}
    </div>
  );
}

function features(): Feature[] {
  const list = tokens();
  const brand = list.filter(onBrand);
  const changes = list.filter((t) => t.value.dark !== t.value.light);
  return [
    { icon: "category", value: String(list.length), title: "gradient tokens", detail: `${brand.length} brand surfaces under text-on-primary, ${list.length - brand.length} washes that fade into the surface.` },
    { icon: "eye", value: String(changes.length), title: "change on the dark theme", detail: `${changes.map((t) => t.name).join(", ")}; the others keep their colours.` },
    { icon: "trend-up", value: `${list.filter((t) => t.ease).length} of ${list.length}`, title: "eased", detail: "Each fade is eased, so it has no visible end." },
  ];
}

/* ---------- 02 and 03 the gradients ---------- */

function GradientCard({ t, theme }: { t: GradientToken; theme: Theme }) {
  return (
    <div className="flex min-w-0 flex-1 basis-0 flex-col gap-16">
      <GradientSwatch token={t.name} className="h-[calc(var(--rssb-space-64)_*_2)] w-full rounded-lg" />
      <div className="flex flex-col gap-8">
        <Mono>{t.name}</Mono>
        <span className="text-content-regular text-primary">{job(t)}</span>
        <Mono className="break-all text-muted">{t.value[theme]}</Mono>
        <span className="text-caption-regular text-secondary">{eased(t)}</span>
        <span className="text-caption-regular text-secondary">
          Text on it: {t.text.join(", ")}
          {t.marks?.length ? `; focus ring ${t.marks[0]}` : ""}
        </span>
      </div>
    </div>
  );
}

function GradientsFrame({ spec, theme }: { spec: DocSpec; theme: Theme }) {
  const s = siteSection(ID, "gradients");
  const changes = tokens().filter((t) => t.value.dark !== t.value.light).length;
  return (
    <Frame
      slug={theme === "dark" ? "gradients-dark" : "gradients"}
      spec={spec}
      theme={theme === "dark" ? "dark" : undefined}
      lead={theme === "dark" ? `The same gradients on the dark theme: ${changes} of them take darker colours there, the others keep theirs.` : s.description}
    >
      <div className="flex flex-col gap-48">
        {rows(tokens(), 3).map((line) => (
          <div key={line[0].name} className="flex gap-32">
            {line.map((t) => (
              <GradientCard key={t.name} t={t} theme={theme} />
            ))}
            <Fill count={3 - line.length} />
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ---------- 05 same as Figma ---------- */

const W = { token: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0", value: "min-w-0 flex-1", why: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0" };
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
          <div key="t" className="flex flex-col gap-8">
            <GradientSwatch token={r.token} className="h-32 w-full rounded-md" />
            <Mono>{r.token}</Mono>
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

/* ---------- the page ---------- */

export function Doc({ spec }: { spec: DocSpec }) {
  const colour = designSection("Colour");
  const where = siteSection(ID, "where");
  const donts = siteSection(ID, "donts");
  const parity = siteSection(ID, "same-as-figma");
  // DESIGN.md has no section of its own for gradients: its Colour role table names them in some rows.
  const roleRows = colour.tables[0].rows.filter((r) => /gradient/.test(r[1]));
  return (
    <>
      <HeroFrame spec={spec} groupTitle="Foundations" crumbs={["Foundations"]} description={[siteLead(ID)]} art={<GradientSpecimen />} glance={features()} />

      <GradientsFrame spec={spec} theme="light" />
      <GradientsFrame spec={spec} theme="dark" />

      <Frame slug="usage" spec={spec} lead={where.description}>
        <Block title={where.title}>
          <RuleList rules={where.items} />
        </Block>
        <Block title="Which gradient for which job">
          <RoleTable table={{ head: colour.tables[0].head, rows: roleRows }} />
        </Block>
        <Block title={donts.title}>
          <RuleList rules={donts.items} />
        </Block>
        <Block title="In code">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {siteUsage(ID).map((p) => (
              <Para key={p}>{p}</Para>
            ))}
          </div>
          <CodeBlock code={siteCode(ID, "usageCode")} />
          <CodeBlock code={siteCode(ID, "cssCode")} />
        </Block>
      </Frame>

      <Frame slug="same-as-figma" spec={spec} lead={parity.description}>
        <ParityTable list={figmaParity("gradient")} />
      </Frame>
    </>
  );
}
