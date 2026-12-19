/**
 * Icons' Figma documentation page, from the live /foundations/icons page (its lead, the words of each
 * section, the size and style tables it keeps as data, the code samples), docs/scripts/icon-list.json
 * (every icon's name and category, the status names and the old aliases, as the site reads them),
 * tokens/tokens.json (the icon sizes and the icon colours) and DESIGN.md "Iconography" (the rules and
 * the Do / Don't pairs). Each icon is drawn by the RSSB Icon component, so its strokes and fills come
 * out in the colour of the text around it and the binding script binds them to the icon colours.
 * Frames 04 and 05 are the four styles in the light and the dark theme: the pair the dark check
 * compares. The icons are licensed for RSSB products: they go into the RSSB Figma file, never into a
 * public folder.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { Block, CodeBlock, Fill, Frame, HeroFrame, LEAD, rows, type DocSpec, type Feature } from "../_lib/frames";
import { ColourSwatch, DesignBlocks, Line, MdText, Mono, Para, RuleList, Rows, TokenRows, type FoundationFrame, type TokenItem } from "../_lib/foundation";
import { designSection, jsxText, siteCode, siteLead, siteList, siteParas, siteRecord, siteSection, siteStrings, siteUsage } from "../_lib/site";
import { hexOf, rssb, type Theme } from "@/lib/rssb";
import { tokenExcerpt } from "@/lib/tokens";
import { Icon, ICON_BOLD_FALLBACKS, ICON_BULK_FALLBACKS, ICON_NAMES, type IconName, type IconVariant } from "@/registry/ui/icon";

export const NAME = "Icons";
export const PAGE = "/foundations/icons";
export const FRAMES: FoundationFrame[] = [
  { slug: "overview", title: "Overview", tag: "Foundation" },
  { slug: "set", title: "The set", tag: "Foundation" },
  { slug: "sizes", title: "Sizes", tag: "Tokens" },
  { slug: "styles", title: "Linear, bulk, two-tone and bold", tag: "Styles" },
  { slug: "styles-dark", title: "The four styles on the dark theme", tag: "Styles" },
  { slug: "colour", title: "Colour", tag: "Tokens" },
  { slug: "status", title: "Status icons", tag: "Names" },
  { slug: "accessibility", title: "Accessibility", tag: "Guidelines" },
  { slug: "all-icons", title: "All icons", tag: "Set" },
  { slug: "usage", title: "Using icons", tag: "Guidelines" },
  { slug: "footer", title: "Footer", tag: "Foundation" },
];

const ID = "icons";

/* The list the site reads (docs/scripts/icon-list.json): names, categories, status names, aliases. */
type IconList = { categories: Record<string, string>; statusNames: Record<string, string>; aliases: Record<string, string>; icons: { name: IconName; category: string }[] };
let cache: IconList | null = null;
const list = () => (cache ??= JSON.parse(readFileSync(path.join(process.cwd(), "scripts", "icon-list.json"), "utf8")) as IconList);
const own = (o: Record<string, string>) => Object.entries(o).filter(([k]) => !k.startsWith("$"));

/** The site's style table, as it keeps it: variant, label, colour class, use, never. */
const styles = () => siteList(ID, "STYLES") as { variant: IconVariant; label: string; colour: string; use: string; never?: string }[];
/** The six drawings the site shows in each style. */
const styleSample = () => siteStrings(ID, "STYLE_SAMPLE") as IconName[];
const sizeTokens = () => rssb().spacing.tokens.filter((t) => /^icon-\d+$/.test(t.name));
const SIZES = [16, 20, 24] as const;

/* ---------- 01 overview ---------- */

function IconSpecimen() {
  return (
    <div className="flex w-full flex-col gap-24 rounded-xl bg-subtle p-32">
      {styles().map((st) => (
        <div key={st.variant} className="flex items-center gap-24">
          <Mono className="w-[calc(var(--rssb-space-64)_+_var(--rssb-space-16))] shrink-0 text-muted">{st.variant}</Mono>
          <span className={`flex items-center gap-16 ${st.colour}`}>
            {styleSample().map((n) => (
              <Icon key={n} name={n} size={24} variant={st.variant} />
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

function features(): Feature[] {
  const cats = Object.values(list().categories);
  return [
    { icon: "category", value: String(ICON_NAMES.length), title: "icons", detail: `In ${cats.length} groups: ${cats.join(", ")}.` },
    { icon: "eye", value: String(styles().length), title: "styles of each drawing", detail: `${styles().map((s) => s.label).join(", ")}.` },
    { icon: "maximize", value: String(sizeTokens().length), title: "sizes", detail: `${sizeTokens().map((t) => t.name).join(", ")}; 20 by default.` },
  ];
}

/* ---------- 03 sizes ---------- */

function sizeItems(): TokenItem[] {
  const use = siteRecord(ID, "SIZE_USE");
  const stroke = siteRecord(ID, "STROKE");
  return sizeTokens().map((t) => ({ name: t.name, value: `${t.value}, stroke ${stroke[t.name]}`, usage: use[t.name] }));
}

/* ---------- 04 and 05 styles ---------- */

function fallbacks() {
  const raw = siteParas(ID, "styles").find((p) => p.includes("ICON_BULK_FALLBACKS"))!;
  const lead = jsxText(raw.slice(0, raw.indexOf("{ICON_BULK_FALLBACKS")));
  const middle = jsxText(raw.slice(raw.indexOf("))}") + 3, raw.indexOf("{Object.entries")));
  const tail = jsxText(raw.slice(raw.lastIndexOf("))}") + 3));
  const bold = Object.entries(ICON_BOLD_FALLBACKS).map(([n, draws]) => `${n} draws ${draws}`);
  return `${lead} ${ICON_BULK_FALLBACKS.join(", ")}${middle} ${bold.join(", ")}${tail}`;
}

function StyleTable() {
  return (
    <Rows
      columns={[
        { title: "Style", className: "w-[calc(var(--rssb-space-64)_*_2)] shrink-0" },
        ...SIZES.map((s) => ({ title: String(s), className: "w-[calc(var(--rssb-space-64)_*_3)] shrink-0" })),
        { title: "Use", className: "min-w-0 flex-1" },
        { title: "Never", className: "w-[calc(var(--rssb-space-64)_*_3)] shrink-0" },
      ]}
      items={styles()}
      rowKey={(st) => st.variant}
      cell={(st, i) => {
        if (i === 0) return <span>{st.label}</span>;
        if (i <= 3)
          return (
            <Line>
              <span className={`flex items-center gap-8 ${st.colour}`}>
                {styleSample().map((n) => (
                  <Icon key={n} name={n} size={SIZES[i - 1]} variant={st.variant} />
                ))}
              </span>
            </Line>
          );
        if (i === 4) return <span>{st.use}</span>;
        return <span>{st.never || "—"}</span>;
      }}
    />
  );
}

function StylesFrame({ spec, theme }: { spec: DocSpec; theme: Theme }) {
  const s = siteSection(ID, "styles");
  return (
    <Frame
      slug={theme === "dark" ? "styles-dark" : "styles"}
      spec={spec}
      theme={theme === "dark" ? "dark" : undefined}
      lead={theme === "dark" ? "The same table on the dark theme: each style keeps its colour token, and the tokens take their dark values." : s.description}
    >
      <div className="flex flex-col gap-32">
        <StyleTable />
        <Para className={LEAD}>{fallbacks()}</Para>
      </div>
    </Frame>
  );
}

/* ---------- 06 colour ---------- */

/** The text class of each icon colour token (written out, so the class list finds them). */
const ICON_CLASS: Record<string, string> = { "icon-default": "text-icon-default", "icon-strong": "text-icon-strong", "icon-brand": "text-icon-brand", "icon-disabled": "text-icon-disabled" };

function colourItems() {
  return rssb()
    .color.tokens.filter((t) => t.name.startsWith("icon-"))
    .map((t) => ({ name: t.name, light: hexOf(t.name, "light"), dark: hexOf(t.name, "dark"), usage: t.usage }));
}

function ColourRows() {
  return (
    <div className="flex flex-col">
      {colourItems().map((t) => (
        <div key={t.name} className="flex items-start gap-48 border-t border-solid border-default py-24">
          <div className="flex w-[calc(var(--rssb-space-64)_*_5)] shrink-0 flex-col gap-8">
            <Mono>{t.name}</Mono>
            <Mono className="text-muted">
              {t.light} light, {t.dark} dark
            </Mono>
            <MdText md={t.usage} className="text-caption-regular text-secondary" />
          </div>
          <div className="flex items-center gap-24">
            <ColourSwatch token={t.name} className="size-avatar-40 rounded-md" />
            <span className={`flex items-center gap-16 ${ICON_CLASS[t.name] ?? "text-primary"}`}>
              <Icon name="empty-wallet" size={24} variant="bulk" />
              <Icon name="chevron-down" size={24} />
              <Icon name="close-circle" size={24} />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- 07 status ---------- */

function StatusTables() {
  const status = own(list().statusNames);
  const aliases = own(list().aliases);
  return (
    <>
      <Block title="Status icon names">
        <Rows
          columns={[
            { title: "Name", className: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0" },
            { title: "Means", className: "min-w-0 flex-1" },
            { title: "Icon", className: "w-[calc(var(--rssb-space-64)_*_3)] shrink-0" },
          ]}
          items={status}
          rowKey={([n]) => n}
          cell={([name, means], i) =>
            [
              <Line key="n">
                <Mono>{name}</Mono>
              </Line>,
              <span key="m">{means}</span>,
              <span key="i" className="flex items-center gap-16 text-primary">
                {SIZES.map((s) => (
                  <Icon key={s} name={name as IconName} size={s} />
                ))}
              </span>,
            ][i]
          }
        />
      </Block>
      <Block title="Old names kept as aliases" lead="Flagged by lint:usage.">
        <Rows
          columns={[
            { title: "Old name", className: "w-[calc(var(--rssb-space-64)_*_4)] shrink-0" },
            { title: "Write instead", className: "min-w-0 flex-1" },
          ]}
          items={aliases}
          rowKey={([n]) => n}
          cell={([alias, use], i) =>
            [
              <Line key="a">
                <Mono>{alias}</Mono>
              </Line>,
              <Line key="u">
                <Mono>{use}</Mono>
              </Line>,
            ][i]
          }
        />
      </Block>
    </>
  );
}

/* ---------- 09 all icons ---------- */

function AllIcons() {
  const icons = [...list().icons].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      {Object.entries(list().categories).map(([id, title]) => {
        const group = icons.filter((i) => i.category === id);
        return (
          <Block key={id} title={title} lead={`${group.length} icons.`}>
            <div className="flex flex-col gap-16">
              {rows(group, 8).map((line) => (
                <div key={line[0].name} className="flex gap-16">
                  {line.map((i) => (
                    <div key={i.name} className="flex min-w-0 flex-1 basis-0">
                      <div className="flex w-full flex-col items-center gap-12 rounded-lg bg-subtle px-8 py-24 text-center text-icon-strong">
                        <Icon name={i.name} size={24} />
                        <Mono className="text-secondary">{i.name}</Mono>
                      </div>
                    </div>
                  ))}
                  <Fill count={8 - line.length} />
                </div>
              ))}
            </div>
          </Block>
        );
      })}
    </>
  );
}

/* ---------- the page ---------- */

export function Doc({ spec }: { spec: DocSpec }) {
  const design = designSection("Iconography");
  const s = (id: string) => siteSection(ID, id);
  const paras = (id: string) => siteParas(ID, id).filter((p) => !p.includes("{ICON_")).map(jsxText);
  return (
    <>
      <HeroFrame spec={spec} groupTitle="Foundations" crumbs={["Foundations"]} description={[siteLead(ID, { "ICON_NAMES.length": ICON_NAMES.length })]} art={<IconSpecimen />} glance={features()} />

      <Frame slug="set" spec={spec} lead={s("set").description}>
        <Block title="Install">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {paras("set").map((p) => (
              <Para key={p}>{p.replace(/^Install:\s*(\w)/, (_, c: string) => c.toUpperCase())}</Para>
            ))}
          </div>
          <CodeBlock code={siteCode(ID, "installCode")} />
        </Block>
        <Block title={s("adding-icons").title}>
          {/* The site's last item ends on its search box; the frame has none, so that sentence is left out. */}
          <RuleList rules={s("adding-icons").items.map((r) => r.replace(/\s*The search below[^.]*\.\s*$/, ""))} />
        </Block>
      </Frame>

      <Frame slug="sizes" spec={spec} lead={s("sizes").description}>
        <div className="flex flex-col gap-48">
          <TokenRows items={sizeItems()} visual={(t) => <Icon name="profile-2user" size={Number(t.name.slice(5)) as 16 | 20 | 24} className="text-primary" />} />
          <CodeBlock code={siteCode(ID, "sizeCode")} />
        </div>
      </Frame>

      <StylesFrame spec={spec} theme="light" />
      <StylesFrame spec={spec} theme="dark" />

      <Frame slug="colour" spec={spec} lead={s("colour").description}>
        <div className="flex flex-col gap-48">
          <ColourRows />
          <CodeBlock code={siteCode(ID, "colourCode")} />
        </div>
      </Frame>

      <Frame slug="status" spec={spec} lead={s("status").description}>
        <StatusTables />
      </Frame>

      <Frame slug="accessibility" spec={spec} lead={s("accessibility").description}>
        <div className="flex flex-col">
          <CodeBlock code={siteCode(ID, "a11yCode")} />
        </div>
      </Frame>

      <Frame slug="all-icons" spec={spec} lead={`${ICON_NAMES.length} icons in ${Object.keys(list().categories).length} groups, each drawn linear at 24 in icon-strong, by name. The icons ship inside the Icon component, never as files.`}>
        <AllIcons />
      </Frame>

      <Frame slug="usage" spec={spec} lead={design.intro[0]}>
        <DesignBlocks design={design} />
        <Block title="Styles in code">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {paras("styles").map((p) => (
              <Para key={p}>{p}</Para>
            ))}
          </div>
          <CodeBlock code={siteCode(ID, "styleCode")} />
          <CodeBlock code={siteCode(ID, "boldCode")} />
        </Block>
        <Block title="The size tokens">
          <div className={`flex flex-col gap-16 ${LEAD}`}>
            {siteUsage(ID).map((p) => (
              <Para key={p}>{p}</Para>
            ))}
          </div>
          <CodeBlock code={tokenExcerpt(sizeTokens().map((t) => `--rssb-${t.name}`))} />
        </Block>
      </Frame>
    </>
  );
}
