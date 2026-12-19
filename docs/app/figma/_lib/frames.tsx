/**
 * The frames of a Figma documentation page, shared by every component. Each frame is a top-level
 * <section data-frame="NN-name"> (1440 wide on the canvas, 1920 for the matrix; figma.css) built
 * only from RSSB preset classes and registry components, laid out with flex and grid (no tables),
 * so Extract designs turns it into editable auto-layout layers. The parts that differ per component
 * (the stage, the matrix, live examples, screens) come from the component's module in ../_components.
 *
 * The look (documentation only; components are drawn exactly as the registry makes them): large
 * titles in medium weight (.fd-soft), an 18/28 lead in a narrow column
 * (.fd-lead), hairlines between sections, and components on large quiet stages with even gutters.
 * Nothing in the chrome is bold or black-on-white loud, so the components carry the contrast.
 */
import { Fragment } from "react";
import type * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Icon } from "@/registry/ui/icon";
import { plain, tokenValue, type MdDoc, type Spec, type SpecProp, type SpecSize, type TokenRef } from "./source";

export type FrameId = { n: string; slug: string; title: string; tag: string };

export const FRAMES: FrameId[] = [
  { n: "01", slug: "overview", title: "Overview", tag: "Component" },
  { n: "02", slug: "anatomy", title: "Anatomy and rules", tag: "Anatomy" },
  { n: "03", slug: "matrix", title: "Variants, sizes and states", tag: "Variants" },
  { n: "04", slug: "matrix-dark", title: "Variants on the dark theme", tag: "Variants" },
  { n: "05", slug: "properties", title: "Properties", tag: "Properties" },
  { n: "06", slug: "spacing-tokens", title: "Spacing and tokens", tag: "Specification" },
  { n: "07", slug: "donts-dos", title: "Don'ts and do's", tag: "Guidelines" },
  { n: "08", slug: "rssb-screens", title: "In RSSB screens", tag: "Examples" },
  { n: "09", slug: "footer", title: "Footer", tag: "Component" },
];

/** A spec with the frames its page draws: a frame whose data a component does not have is left
    out, the others are numbered in order, and some take a title of their own ("Sizes and states"
    for a component with no variants). Made by planFrames in page.tsx. */
export type DocSpec = Spec & { frames?: FrameId[] };

/** The frames a page draws, numbered 01, 02 ... in order, without the skipped ones. */
export function planFrames({ skip = [], titles = {}, tags = {} }: { skip?: string[]; titles?: Record<string, string>; tags?: Record<string, string> } = {}): FrameId[] {
  return FRAMES.filter((f) => !skip.includes(f.slug)).map((f, i) => ({ ...f, n: String(i + 1).padStart(2, "0"), title: titles[f.slug] ?? f.title, tag: tags[f.slug] ?? f.tag }));
}

const frameKey = (f: FrameId) => `${f.n}-${f.slug}`;
/** The in-page link to a frame, built from its slug (stable when frames are left out or renumbered). */
export const frameHref = (slug: string) => `#frame-${slug}`;
const framesOf = (spec: DocSpec) => spec.frames ?? FRAMES;
const frameOf = (spec: DocSpec, slug: string) => framesOf(spec).find((f) => f.slug === slug) ?? FRAMES.find((f) => f.slug === slug)!;

/* Text columns: a lead or paragraph is at most 704 wide, about 75 characters at 18px. */
export const LEAD = "max-w-[calc(var(--rssb-space-64)_*_11)]";

/* Layout is flex only (no CSS grid, no tables): rows of equal columns, 48 apart. Figma reads each
   as an auto-layout frame. */
export const ROW = "flex gap-48";
export const COL = "min-w-0 flex-1 basis-0";
const SIDE = "w-[calc(var(--rssb-space-64)_*_6)] shrink-0";
/** Split a list into rows of n. */
export function rows<T>(items: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += n) out.push(items.slice(i, i + n));
  return out;
}
/** Empty columns that keep the last row's items the width of the others. */
export function Fill({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: Math.max(0, count) }, (_, i) => (
        <span key={i} aria-hidden="true" className={COL} />
      ))}
    </>
  );
}

/* ---------- small pieces ---------- */

export function Logo({ className = "h-logo-height" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/rssb-logo.svg" alt="RSSB" className={`${className} w-auto`} />;
}

/** A token, prop or value name, as a quiet chip. */
export function Name({ children }: { children: React.ReactNode }) {
  return <code className="rounded-sm bg-subtle px-8 py-2 font-mono text-label-sm text-primary">{children}</code>;
}

export function CodeBlock({ code }: { code: string }) {
  return <pre className="m-0 overflow-hidden whitespace-pre-wrap break-words rounded-lg bg-subtle p-24 font-mono text-label-sm text-secondary">{code}</pre>;
}

/** The large quiet stage live components stand on. */
export function Stage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`flex flex-wrap items-end justify-center gap-x-48 gap-y-40 rounded-xl bg-subtle p-48 ${className}`}>{children}</div>;
}

export function Captioned({ caption, children }: { caption: React.ReactNode; children: React.ReactNode }) {
  return (
    <figure className="m-0 flex flex-col items-center gap-16">
      <div className="flex min-h-button-lg-height items-center">{children}</div>
      <figcaption className="text-caption-regular text-secondary">{caption}</figcaption>
    </figure>
  );
}

/** A colour swatch for a token: its fill is the token itself, so it follows the theme. */
export function Swatch({ token }: { token: TokenRef | undefined }) {
  if (!token?.var) return <span aria-hidden="true" className="inline-block size-icon-20 shrink-0 rounded-full border border-dashed border-strong" />;
  /* A gradient token is an image, so it is the swatch's background, not its colour. */
  const style = token.var.includes("shadow") ? { boxShadow: `var(${token.var})` } : token.var.includes("gradient") ? { backgroundImage: `var(${token.var})` } : { backgroundColor: `var(${token.var})` };
  return <span aria-hidden="true" className="inline-block size-icon-20 shrink-0 rounded-full border border-solid border-default" style={style} />;
}

/** The small pill above a frame title. */
function Tag({ children }: { children: React.ReactNode }) {
  return <span className="self-start rounded-full border border-solid border-default px-12 py-4 text-caption-regular text-secondary">{children}</span>;
}

/** The quiet identity strip at the top of every frame: the system on the left, the place on the right. */
function Strip({ right }: { right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-16 border-b border-solid border-default px-64 py-24">
      <p className="m-0 flex items-center gap-12 text-caption-medium text-primary">
        <Logo className="h-24" />
        RSSB Design System
      </p>
      <p className="m-0 flex items-center gap-8 text-caption-regular text-secondary">{right}</p>
    </div>
  );
}

function Place({ spec, f }: { spec: DocSpec; f: FrameId }) {
  return (
    <>
      <span>{spec.name}</span>
      <span className="text-muted">
        {f.n} / {framesOf(spec)[framesOf(spec).length - 1].n}
      </span>
    </>
  );
}

/* ---------- frame shell ---------- */

/** Every frame but the overview and footer: the strip, then the tag, title and lead above a
    hairline, then the sections, each parted from the last by a hairline (.fd-sections). */
export function Frame({
  slug,
  spec,
  lead,
  children,
  wide = false,
  theme,
}: {
  slug: string;
  spec: DocSpec;
  lead?: React.ReactNode;
  children: React.ReactNode;
  wide?: boolean;
  theme?: "dark";
}) {
  const f = frameOf(spec, slug);
  const titleId = `frame-${frameKey(f)}-title`;
  return (
    <section
      data-frame={frameKey(f)}
      data-theme={theme}
      id={`frame-${f.slug}`}
      aria-label={`${spec.name} / ${f.n} ${f.title}`}
      className={`figma-frame ${wide ? "figma-frame-wide" : ""} overflow-hidden rounded-xl bg-surface text-primary`}
    >
      <Strip right={<Place spec={spec} f={f} />} />
      <header className="flex flex-col gap-24 border-b border-solid border-default px-64 py-64">
        <Tag>{f.tag}</Tag>
        <div className="flex flex-col gap-16">
          <h2 id={titleId} className="fd-soft m-0 text-heading-2 text-primary">
            {f.title}
          </h2>
          {lead ? <p className={`fd-lead m-0 ${LEAD} text-secondary`}>{lead}</p> : null}
        </div>
      </header>
      <div className="fd-sections flex flex-col gap-64 p-64">{children}</div>
    </section>
  );
}

/** A titled block inside a frame. */
export function Block({ title, lead, aside, children }: { title: string; lead?: React.ReactNode; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-40">
      <div className="flex items-end justify-between gap-32">
        <div className="flex flex-col gap-8">
          <h3 className="fd-soft m-0 text-feature-standard text-primary">{title}</h3>
          {lead ? <p className={`m-0 ${LEAD} text-content-regular text-secondary`}>{lead}</p> : null}
        </div>
        {aside}
      </div>
      {children}
    </div>
  );
}

/* ---------- canvas nav ---------- */

export function CanvasNav({ spec }: { spec: DocSpec }) {
  return (
    <nav aria-label={`${spec.name} frames`} data-figma-nav="" className="figma-frame flex flex-wrap items-center gap-x-24 gap-y-8 rounded-xl bg-surface px-64 py-24">
      <span className="pe-8 text-caption-medium text-primary">{spec.name}</span>
      {framesOf(spec).map((f) => (
        <a key={f.slug} href={frameHref(f.slug)} className="text-caption-regular text-secondary no-underline hover:text-primary">
          <span className="pe-4 text-muted">{f.n}</span>
          {f.title}
        </a>
      ))}
    </nav>
  );
}

/* ---------- 01 overview: the hero ---------- */

export type Part = { name: string; description: string };
/** A rule for using a component, written for designers: a short title and one or two plain sentences. */
export type Rule = { title: string; text: string };

/** A component name with the article its first sound takes: "a Button", "an Input", "an Alert". */
export function withArticle(name: string) {
  return `${/^[aeio]/i.test(name) || /^u(?!s|ni|ser)/i.test(name) ? "an" : "a"} ${name}`;
}

/** The languages RSSB screens are written in; every label is translated into each. */
export const LANGUAGES = ["Kinyarwanda", "English", "French"];
const listOf = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : items.join(""));
/** The at-a-glance row about languages: the count and the list come from LANGUAGES. */
export function languagesFeature(tail: string): Feature {
  return { icon: "global", value: String(LANGUAGES.length), title: "languages", detail: `${listOf(LANGUAGES)}. ${tail}` };
}
export type Feature = { title: string; value: string; detail: string; icon: React.ComponentProps<typeof Icon>["name"] };

/** Small grey line above a column title. */
function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`m-0 text-caption-regular text-muted ${className}`}>{children}</p>;
}

/** A link line at the foot of a hero column: what it is, an arrow, where it goes. */
function Foot({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p className="m-0 flex flex-wrap items-center gap-8 border-t border-solid border-default pt-24 text-caption-regular text-secondary">
      <span>{label}</span>
      <Icon name="arrow-right" size={16} className="text-icon-default" />
      {children}
    </p>
  );
}

const HERO_SIDE = "flex w-[calc(var(--rssb-space-64)_*_6.5)] shrink-0 flex-col gap-48 py-64";

/** The hero illustration on its dark pill stage: a drawing (public/figma/<id>-hero.svg), not the
    component. The real component starts in the next frame. */
export function HeroArt({ id, alt, live }: { id: string; alt: string; /** A component with no hero art yet: its live specimen on the same dark stage. */ live?: React.ReactNode }) {
  if (live)
    return (
      <div data-theme="dark" role="img" aria-label={alt} className="fd-art flex items-center justify-center p-48">
        {live}
      </div>
    );
  return (
    <div data-theme="dark" className="fd-art">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/figma/${id}-hero.svg`} alt={alt} className="fd-art-img" />
    </div>
  );
}

/** Three columns parted by hairlines: what it is, the component on its dark stage, what is inside. */
export function HeroFrame({
  spec,
  groupTitle,
  description,
  art,
  glance,
  crumbs = ["Components", groupTitle],
}: {
  spec: DocSpec;
  groupTitle: string;
  description: string[];
  art: React.ReactNode;
  glance: Feature[];
  /** Where the page sits, shown in the strip before its name (a foundation: ["Foundations"]). */
  crumbs?: string[];
}) {
  const f = frameOf(spec, "overview");
  return (
    <section data-frame={frameKey(f)} id={`frame-${f.slug}`} aria-label={`${spec.name} / ${f.n} ${f.title}`} className="figma-frame overflow-hidden rounded-xl bg-surface text-primary">
      <Strip
        right={
          <>
            {crumbs.map((c) => (
              <Fragment key={c}>
                <span>{c}</span>
                <Icon name="arrow-right" size={16} className="text-icon-default" />
              </Fragment>
            ))}
            <span className="text-primary">{spec.name}</span>
          </>
        }
      />
      <div className="flex">
        <div className={`${HERO_SIDE} pe-48 ps-64`}>
          <div className="flex flex-col gap-12">
            <Eyebrow>Overview</Eyebrow>
            <h2 className="fd-soft m-0 text-heading-3 text-primary">Description</h2>
          </div>
          <div className="flex flex-1 flex-col gap-16">
            {description.map((p) => (
              <p key={p} className="m-0 text-content-regular text-secondary">
                {p}
              </p>
            ))}
          </div>
          <Foot label="Documentation">
            <a href={spec.page} className="text-caption-medium text-primary underline underline-offset-4">
              {spec.page}
            </a>
          </Foot>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-48 border-x border-solid border-default px-48 py-64">
          <div className="flex flex-col items-center gap-12">
            <Eyebrow>{groupTitle}</Eyebrow>
            <h1 className="fd-soft m-0 text-heading-3 text-primary">{spec.name}</h1>
          </div>
          <div className="flex w-full flex-1 items-center">{art}</div>
          {/* A foundation has no status of its own: no badge. */}
          {spec.status ? (
            <div className="flex flex-col items-center gap-12">
              <Badge tone={spec.status === "approved" ? "success" : "neutral"} showDot>
                {spec.status.charAt(0).toUpperCase() + spec.status.slice(1)}
              </Badge>
            </div>
          ) : null}
        </div>

        <div className={`${HERO_SIDE} pe-64 ps-48`}>
          <div className="flex flex-col gap-12">
            <Eyebrow>Overview</Eyebrow>
            <h2 className="fd-soft m-0 text-heading-3 text-primary">At a glance</h2>
          </div>
          <ul className="m-0 flex flex-1 list-none flex-col self-stretch p-0">
            {glance.map((g, i) => (
              <li key={g.title} className={`flex gap-12 border-x border-b border-solid border-default p-16 ${i === 0 ? "rounded-t-lg border-t" : ""} ${i === glance.length - 1 ? "rounded-b-lg" : ""}`}>
                <Icon name={g.icon} size={20} className="shrink-0 text-icon-default" />
                <span className="flex flex-col gap-2">
                  <span className="text-content-accent text-primary">
                    {g.value} {g.title}
                  </span>
                  <span className="text-caption-regular text-secondary">{g.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- 02 anatomy and rules ---------- */

/** A number in a circle: the same marker on the stage and in the parts list. */
export function PartNumber({ n }: { n: number }) {
  return <span className="flex size-icon-24 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-label-sm text-on-secondary">{n}</span>;
}

/** A part number with its leader line, pointing at a part from one side: "top" sits above the
    part (number, then a line down to it), "bottom" below it, "left" and "right" beside it. */
export function Callout({ n, side, long = false, className = "" }: { n: number; side: "top" | "bottom" | "left" | "right"; long?: boolean; className?: string }) {
  const vertical = side === "top" || side === "bottom";
  /* long: a line twice as long, to stagger the numbers of parts that sit close together. */
  const size = long ? "48" : "24";
  const line = <span className={vertical ? `${size === "48" ? "h-48" : "h-24"} border-l border-solid border-primary` : `${size === "48" ? "w-48" : "w-24"} border-t border-solid border-primary`} />;
  return (
    <span className={`flex shrink-0 items-center ${vertical ? "flex-col" : ""} ${className}`}>
      {side === "top" || side === "left" ? (
        <>
          <PartNumber n={n} />
          {line}
        </>
      ) : (
        <>
          {line}
          <PartNumber n={n} />
        </>
      )}
    </span>
  );
}

export function AnatomyFrame({ spec, rules, stage, parts }: { spec: DocSpec; rules: Rule[]; stage: React.ReactNode; parts: Part[] }) {
  return (
    <Frame slug="anatomy" spec={spec} lead={`The parts every ${spec.name} is made of, and the rules for using one.`}>
      <div className={ROW}>
        <div className="flex min-h-[calc(var(--rssb-space-64)_*_8)] min-w-0 flex-1 items-center justify-center rounded-xl bg-subtle p-48">{stage}</div>
        <div className="flex w-[calc(var(--rssb-space-64)_*_7.5)] shrink-0 flex-col justify-center gap-32">
          <h3 className="fd-soft m-0 text-feature-standard text-primary">Parts</h3>
          <ol className="m-0 flex list-none flex-col gap-24 p-0">
            {parts.map((p, i) => (
              <li key={p.name} className="flex gap-16">
                <PartNumber n={i + 1} />
                <span className="flex flex-col gap-4">
                  <span className="text-content-accent text-primary">{p.name}</span>
                  <span className="text-content-regular text-secondary">{p.description}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {rules.length ? (
        <Block title="The rules" lead={`${rules.length} rules for using ${withArticle(spec.name)}. The Don'ts and do's frame shows common mistakes, each with its fix.`}>
          <div className="flex flex-col gap-40">
            {rows(rules.map((r, i) => ({ r, i })), 3).map((line) => (
              <ol key={line[0].i} className={`m-0 ${ROW} list-none p-0`}>
                {line.map(({ r, i }) => (
                  <li key={r.title} value={i + 1} className={`${COL} flex flex-col gap-8`}>
                    <span className="text-caption-regular text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-content-accent text-primary">{r.title}</span>
                    <span className="text-content-regular text-secondary">{r.text}</span>
                  </li>
                ))}
                <Fill count={3 - line.length} />
              </ol>
            ))}
          </div>
        </Block>
      ) : null}
    </Frame>
  );
}

/* ---------- 03 and 04 matrix ---------- */

export const SIZE_TITLES: Record<string, string> = { xs: "Extra small", sm: "Small", md: "Medium", lg: "Large", xl: "Extra large" };

/** A group of columns in the matrix: a size or an option, with its columns (icon options, checked
    or not ...). A column title is drawn only when some column has one. */
export type MatrixColumn = { key: string; title?: string };
export type MatrixGroup = { key: string; title: string; meta?: React.ReactNode; columns: MatrixColumn[] };
/** A section of the matrix: a variant (title, name and intent), or one untitled section. */
export type MatrixSection = { key: string; title?: string; intent?: string };
export type MatrixRow = { key: string; title: string };
export type MatrixCell = (a: { section: string; row: string; group: string; column: string }) => React.ReactNode;

const MATRIX_HEAD = "border-b border-solid border-default pb-12 text-caption-medium text-primary";
const MATRIX_SUB = "flex h-icon-20 items-center whitespace-nowrap text-caption-regular text-muted";

/** One section, Untitled-style: a bare grid on a stage. Rows are states, column groups are sizes
    or options, each with its columns. No table: flex columns, so it lands in Figma as auto layout.
    cellClass sets every cell's height, so all groups share their row lines. */
export function StateMatrix({
  section,
  rows: states,
  groups,
  cell,
  cellClass,
  rowsTitle = "State",
  fill = false,
  cellClassFor,
  ground = "subtle",
}: {
  section: MatrixSection;
  rows: MatrixRow[];
  groups: MatrixGroup[];
  cell: MatrixCell;
  cellClass: string;
  rowsTitle?: string;
  /** Spread the columns over the stage (a grid with few columns), instead of packing each group. */
  fill?: boolean;
  /** A row's own cell height, when rows hold content of very different heights. */
  cellClassFor?: (row: string) => string;
  /** The stage the cells sit on: bg-subtle, or the brand gradient for a part made only for it (the on-brand Buttons). */
  ground?: "subtle" | "brand";
}) {
  const cls = (row: string) => cellClassFor?.(row) ?? cellClass;
  const onBrand = ground === "brand";
  // On the brand gradient every word of the stage is white (text-on-primary), as on the surfaces it stands for.
  const head = onBrand ? MATRIX_HEAD.replace("text-primary", "text-on-primary") : MATRIX_HEAD;
  const subHead = onBrand ? MATRIX_SUB.replace("text-muted", "text-on-primary") : MATRIX_SUB;
  const sub = groups.some((g) => g.columns.some((c) => c.title));
  const grow = fill ? "min-w-0 flex-1" : "";
  return (
    <section className="flex flex-col gap-24">
      {section.title ? (
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-12">
            <h3 className="fd-soft m-0 text-feature-standard text-primary">{section.title}</h3>
          </div>
          {section.intent ? <p className={`m-0 ${LEAD} text-content-regular text-secondary`}>{section.intent}</p> : null}
        </div>
      ) : null}
      <div className={`flex items-start justify-between gap-48 rounded-xl px-48 py-40 ${onBrand ? "bg-gradient-brand" : "bg-subtle"}`}>
        <div className="flex flex-col gap-16">
          <span className={head}>{rowsTitle}</span>
          {sub ? <span aria-hidden="true" className={subHead} /> : null}
          {states.map((st) => (
            <span key={st.key} className={`${cls(st.key)} whitespace-nowrap text-caption-regular ${onBrand ? "text-on-primary" : "text-secondary"}`}>
              {st.title}
            </span>
          ))}
        </div>
        {groups.map((g) => (
          <div key={g.key} className={`flex flex-col gap-16 ${grow}`}>
            <span className={`${head} flex items-baseline gap-8`}>
              {g.title}
              {g.meta !== undefined ? <span className={`text-caption-regular ${onBrand ? "text-on-primary" : "text-muted"}`}>{g.meta}</span> : null}
            </span>
            <div className="flex gap-24">
              {g.columns.map((c) => (
                <div key={c.key} className={`flex flex-col gap-16 ${grow}`}>
                  {sub ? <span className={subHead}>{c.title}</span> : null}
                  {states.map((st) => (
                    <span key={st.key} className={cls(st.key)}>
                      {cell({ section: section.key, row: st.key, group: g.key, column: c.key })}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Frames 03 and 04: every section of the matrix, light, then the same on the dark theme. The
    frame title comes from the page's plan ("Sizes and states" when there are no variants). */
export function MatrixFrameShell({
  spec,
  theme,
  lead,
  darkLead = "The same grid on the dark theme.",
  wide = false,
  children,
}: {
  spec: DocSpec;
  theme?: "dark";
  lead: React.ReactNode;
  darkLead?: React.ReactNode;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Frame slug={theme === "dark" ? "matrix-dark" : "matrix"} spec={spec} wide={wide} theme={theme} lead={theme === "dark" ? darkLead : lead}>
      {children}
    </Frame>
  );
}

/* ---------- 05 properties ---------- */

export type PropExample = { caption: string; node: React.ReactNode };

/* A prop with no default is "not set"; only a standard true/false attribute of the element (disabled,
   required, read-only), which is off when left out, reads "false". */
function defaultText(p: SpecProp) {
  if (p.default === null || p.default === undefined) return p.required ? "required" : p.source === "inherited" && p.type === "boolean" ? "false" : "not set";
  return typeof p.default === "string" ? `"${p.default}"` : String(p.default);
}

type PropLike = { name: string; type: string; values?: string[]; valuesFrom?: string; default: unknown; required: boolean; description: string };

/** One property: its name, what it does, its values and default, beside its live examples (when it has some). */
function PropRow({ p, note, def, vals, examples }: { p: PropLike; note?: string; def?: string; vals?: string[]; examples?: PropExample[] }) {
  return (
    <div className={`${ROW} items-start`}>
      <div className={`${SIDE} flex flex-col gap-16`}>
        <h3 className="fd-soft m-0 font-mono text-feature-standard text-primary">{p.name}</h3>
        <p className="m-0 text-content-regular text-secondary">{note ?? p.description}</p>
        <dl className="m-0 flex flex-col gap-12 pt-8">
          <div className="flex flex-col gap-8">
            <dt className="text-caption-regular text-muted">Values</dt>
            <dd className="m-0 flex flex-wrap gap-8">
              {(vals ?? p.values) ? (vals ?? p.values)!.map((v) => <Name key={v}>{v}</Name>) : <Name>{p.valuesFrom ? "an RSSB icon name" : p.type}</Name>}
            </dd>
          </div>
          <div className="flex flex-col gap-8">
            <dt className="text-caption-regular text-muted">Default</dt>
            <dd className="m-0 flex">
              <Name>{def ?? defaultText(p as SpecProp)}</Name>
            </dd>
          </div>
        </dl>
      </div>
      {examples?.length ? (
        <Stage className="min-h-[calc(var(--rssb-space-64)_*_4)] min-w-0 flex-1">
          {examples.map((e) => (
            <Captioned key={e.caption} caption={e.caption}>
              {e.node}
            </Captioned>
          ))}
        </Stage>
      ) : (
        <span aria-hidden="true" className="min-w-0 flex-1" />
      )}
    </div>
  );
}

/* A type a designer can read (string, boolean, a few named values); anything else is left out. */
const plainType = (t: string) => (/^(string|number|boolean)$/.test(t) || /^"[^"]+"( \| "[^"]+")*$/.test(t) ? t : null);

/** The examples and notes of a component's other exported parts (CheckboxGroup), keyed by part name. */
export type PartDocs = Record<
  string,
  {
    lead?: string;
    notes?: Record<string, string>;
    examples?: Record<string, PropExample[]>;
    defaults?: Record<string, string>;
    values?: Record<string, string[]>;
    /** Only these props, in this order, when the part shares the rest with the main component (its lead says so). */
    only?: string[];
  }
>;

export function PropertiesFrame({
  spec,
  examples,
  order,
  notes = {},
  defaults = {},
  parts = {},
  values = {},
  lead,
}: {
  spec: DocSpec;
  examples: Record<string, PropExample[]>;
  order: string[];
  notes?: Record<string, string>;
  /** A default in words where the spec has none to show (a boolean that follows something else when left out). */
  defaults?: Record<string, string>;
  /** The component's other exported parts the spec documents, with their own examples and notes. */
  parts?: PartDocs;
  /** The values a prop takes, in words, where its type names them only by a type of its own (decimals: 0 or 2). */
  values?: Record<string, string[]>;
  /** A lead of the module's own, when the component is used through a part of another name. */
  lead?: string;
}) {
  const shown = order.map((n) => spec.props.find((p) => p.name === n)).filter((p): p is SpecProp => Boolean(p));
  /* Standard attributes, without the ref (a developer's handle on the element, nothing a designer sets). */
  const rest = spec.props.filter((p) => !order.includes(p.name) && p.name !== "ref");
  const documented = (spec.parts as unknown as { name: string; description?: string; props?: PropLike[] }[]).filter((x) => x.props?.length);
  return (
    <Frame slug="properties" spec={spec} lead={lead ?? `Each property of ${spec.name}${documented.length ? ` and its ${documented.map((x) => x.name).join(" and ")}` : ""}: the values it takes, its default and what it changes, with live examples.`}>
      {shown.map((p) => (
        <PropRow key={p.name} p={p} note={notes[p.name]} def={defaults[p.name]} vals={values[p.name]} examples={examples[p.name]} />
      ))}
      {rest.length ? (
        <Block title="Other attributes" lead="Standard attributes of the element, such as an id or a click handler. Class and style are for layout only, such as margin and width.">
          <dl className="m-0 flex flex-col">
            {rest.map((p) => (
              <div key={p.name} className={`${ROW} items-baseline border-t border-solid border-default py-16`}>
                <dt className={`${SIDE} flex flex-wrap items-center gap-8`}>
                  <span className="font-mono text-content-accent text-primary">{p.name}</span>
                  {plainType(p.type) ? <span className="font-mono text-label-sm text-muted">{plainType(p.type)}</span> : null}
                </dt>
                <dd className="m-0 min-w-0 flex-1 text-content-regular text-secondary">{notes[p.name] ?? p.description}</dd>
              </div>
            ))}
          </dl>
        </Block>
      ) : null}
      {documented.map((part) => {
        const d = parts[part.name] ?? {};
        return (
          <Block key={part.name} title={part.name} lead={d.lead ?? part.description}>
            <div className="flex flex-col gap-64">
              {(d.only ? d.only.map((n) => (part.props ?? []).find((p) => p.name === n)).filter((p): p is PropLike => Boolean(p)) : (part.props ?? [])).map((p) => (
                <PropRow key={p.name} p={p} note={d.notes?.[p.name]} def={d.defaults?.[p.name]} vals={d.values?.[p.name]} examples={d.examples?.[p.name]} />
              ))}
            </div>
          </Block>
        );
      })}
    </Frame>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const PARTS = ["background", "veil", "fallback", "label", "border", "shadow", "outline"] as const;
export const STATE_TITLES: Record<string, string> = {
  default: "Default",
  hover: "Hover",
  pressed: "Pressed",
  "focus-visible": "Focus (keyboard)",
  focus: "Focus",
  disabled: "Disabled",
  loading: "Loading",
  error: "Error",
  checked: "Ticked",
  indeterminate: "Mixed",
  "read-only": "Read-only",
  success: "Success",
};

export const titleOf = (name: string) => name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, " ");

/* What each part of a colour token set is, in a designer's words. */
const PART_TITLES: Record<string, string> = { background: "fill", veil: "veil over the fill", fallback: "solid fill without the gradient", label: "label", border: "edge", shadow: "shadow", outline: "focus ring" };

/** A colour that draws nothing: "transparent", or a hex colour with zero alpha (eight digits ending in 00, as tokens.css writes it). */
const isTransparent = (value: string | undefined) => value === "transparent" || /^#(?:[0-9a-f]{3}0|[0-9a-f]{6}00)$/i.test(value ?? "");

function TokenLine({ part, token }: { part: string; token: TokenRef | undefined }) {
  const none = isTransparent(token?.value) ? "None (transparent)" : "None";
  return (
    <span className="flex items-center gap-12">
      <Swatch token={token} />
      <span className="flex flex-col">
        <span className={`${token?.token ? "font-mono" : ""} text-label-sm text-primary`}>{token?.token ?? none}</span>
        <span className="text-label-sm text-muted">{part}</span>
      </span>
    </span>
  );
}

const TIER = ["h-8", "h-24", "h-40"];

/** One measured span of a redline: its label and its width (a preset width class, or flex-1), or
    the width of some text set the way the component sets it (sizer: a label, drawn invisibly), so a
    span can measure a part whose width follows its words. */
export type RedSegment = { label: string; className: string; sizer?: React.ReactNode };

/** A redline: the component with a rail of measured spans along one edge (above, or below when
    something sits above the part measured) and its height on the left. */
export function Redline({
  height,
  heightClass,
  bracketClassName,
  segments,
  rail = "top",
  railClassName = "",
  children,
}: {
  height?: string;
  heightClass?: string;
  /** Where the height bracket sits when the part measured is not at the edge of the rail (a field box under its label). */
  bracketClassName?: string;
  segments: RedSegment[];
  rail?: "top" | "bottom";
  railClassName?: string;
  children: React.ReactNode;
}) {
  const spans = (
    <div className={`flex ${rail === "top" ? "items-end" : "items-start"} ${railClassName}`}>
      {segments.map((g, i) => (
        <span key={i} className={`flex ${rail === "top" ? "flex-col" : "flex-col-reverse"} items-center gap-2 ${g.className}`}>
          {/* Labels sit on the stage colour and above the neighbours' lines, so a label wider than its span stays readable.
              Over a span sized by its words the label takes no width of its own, so the span is exactly as wide as the words. */}
          {g.sizer ? (
            <span className="flex w-0 justify-center">
              <span className="relative whitespace-nowrap bg-subtle px-2 text-label-sm text-error">{g.label}</span>
            </span>
          ) : (
            <span className="relative whitespace-nowrap bg-subtle px-2 text-label-sm text-error">{g.label}</span>
          )}
          {g.sizer ? (
            <span aria-hidden="true" className="invisible h-0 overflow-hidden whitespace-nowrap">
              {g.sizer}
            </span>
          ) : null}
          {/* Spans stand at three heights in turn, so the labels of narrow neighbours never touch. */}
          <span className={`${TIER[i % 3]} w-full border-x border-solid border-error ${rail === "top" ? "border-b" : "border-t"}`} />
        </span>
      ))}
    </div>
  );
  return (
    <div className={`flex gap-12 ${rail === "top" ? "items-end" : "items-start"}`}>
      {height && heightClass ? (
        <span className={`flex items-center gap-4 ${bracketClassName ?? (rail === "bottom" ? "self-end" : "")}`}>
          <span className="text-label-sm text-error">{height}</span>
          <span className={`${heightClass} w-8 border-y border-r border-solid border-error`} />
        </span>
      ) : null}
      <div className="flex flex-col gap-4">
        {rail === "top" ? spans : null}
        {children}
        {rail === "bottom" ? spans : null}
      </div>
    </div>
  );
}

/** Measurement rows: what, the value, the token behind it. */
export function Spec2({ rows }: { rows: [string, string, string][] }) {
  return (
    <dl className="m-0 flex flex-col">
      {rows.map(([k, v, t]) => (
        <div key={k} className="flex items-center justify-between gap-16 border-t border-solid border-default py-12">
          <dt className="text-content-regular text-secondary">{k}</dt>
          <dd className="m-0 flex items-center gap-12">
            <span className="text-content-accent text-primary">{v}</span>
            {/* A row with nothing behind it (a 0px gap) has no token to name. */}
            {t === "none" ? <span className="text-caption-regular text-muted">No token</span> : <Name>{t}</Name>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A size of any component: the spec's size entry, whatever measurements it carries. */
export type SizeLike = Pick<SpecSize, "name" | "default" | "use"> & Record<string, unknown>;

const SIZE_KEYS: Record<string, string> = { height: "Height", width: "Width", box: "Box", paddingX: "Padding x", paddingY: "Padding y", gap: "Gap", icon: "Icon" };
const WEIGHT: Record<number, string> = { 400: "regular", 500: "medium", 700: "bold" };

/** The rows the spec itself gives for a size: every measured token (height, padding, box ...) and the label style. */
export function sizeTokenRows(size: SizeLike): [string, string, string][] {
  const out: [string, string, string][] = [];
  for (const [key, title] of Object.entries(SIZE_KEYS)) {
    const t = size[key] as { token?: string; value?: string } | undefined;
    if (t?.token && t.value) out.push([title, t.value, t.token]);
  }
  const label = size.label as SpecSize["label"] | undefined;
  if (label?.style) out.push(["Label", `${label.fontSize}/${label.lineHeight} ${WEIGHT[label.fontWeight] ?? label.fontWeight}`, label.style]);
  return out;
}

export const SIZE_STAGE = "flex min-h-[calc(var(--rssb-space-64)_*_4)] items-center justify-center rounded-xl bg-subtle p-32";

/** One column per size: the size drawn (with its redline) on a stage, its name and use, then its measurements. */
export function SizeCards({ sizes, stage, rows, use }: { sizes: SizeLike[]; stage: (size: SizeLike) => React.ReactNode; rows: (size: SizeLike) => [string, string, string][]; use: (size: SizeLike) => string }) {
  return (
    <div className={ROW}>
      {sizes.map((size) => (
        <div key={size.name} className={`${COL} flex flex-col gap-24`}>
          <div className={SIZE_STAGE}>{stage(size)}</div>
          <div className="flex flex-col gap-8">
            <div className="flex items-center gap-12">
              <h4 className="m-0 text-highlight-medium text-primary">{SIZE_TITLES[size.name] ?? titleOf(size.name)}</h4>
              {size.default ? <span className="text-caption-regular text-muted">Default</span> : null}
            </div>
            <p className="m-0 min-h-[calc(var(--rssb-space-24)_*_3)] text-content-regular text-secondary">{use(size)}</p>
          </div>
          <Spec2 rows={rows(size)} />
        </div>
      ))}
    </div>
  );
}

/** Frame 06: the module's measurement blocks, then the colour tokens and the shared tokens. */
export function SpacingFrameShell({
  spec,
  lead,
  children,
  tokenTable,
  tokensLead,
  sharedTokens,
}: {
  spec: DocSpec;
  lead: React.ReactNode;
  children?: React.ReactNode;
  tokenTable?: React.ReactNode;
  tokensLead?: React.ReactNode;
  sharedTokens?: React.ReactNode;
}) {
  return (
    <Frame slug="spacing-tokens" spec={spec} lead={lead}>
      {children}
      {tokenTable ? (
        <Block title="Colour tokens" lead={tokensLead}>
          {tokenTable}
        </Block>
      ) : null}
      {sharedTokens ? (
        <Block title="Other tokens" lead={`Tokens ${spec.name} uses that are not in the tables above.`}>
          {sharedTokens}
        </Block>
      ) : null}
    </Frame>
  );
}

/** One card per variant: the variant on a stage beside its tokens, state by state (the states the
    spec lists for the component; a token set for a state it does not have is left out). */
export function TokenTable({
  spec,
  sample,
  extra,
  partTitles = {},
}: {
  spec: Spec;
  sample: (variant: string) => React.ReactNode;
  /** Colours the component draws that the spec's table leaves out (an icon, a dot, a banner's edge). */
  extra?: (variant: string) => { part: string; token: TokenRef }[];
  /** A part's name for this component ("text" for an alert's label). */
  partTitles?: Record<string, string>;
}) {
  const title = (part: string) => partTitles[part] ?? PART_TITLES[part] ?? part;
  /* The spec's states, in its order (the order the matrix uses), that have a token set. */
  const states = spec.states.map((x) => x.name).filter((s) => spec.variants.some((v) => v.tokens[s]));
  if (states.length <= 1) {
    /* One state only (a read-only component): a card per variant, side by side, its tokens under it. */
    const s = states[0] ?? "default";
    const per = spec.variants.length === 4 ? 2 : 3;
    return (
      <div className="flex flex-col gap-24">
        {rows(spec.variants, per).map((line) => (
          <div key={line[0].name} className="flex gap-24">
            {line.map((v) => (
              <div key={v.name} className={`${COL} flex flex-col gap-24 rounded-xl border border-solid border-default p-32`}>
                <div className="flex items-center gap-12">
                  <h4 className="m-0 text-highlight-medium text-primary">{titleOf(v.name)}</h4>
                </div>
                <div className="flex h-[calc(var(--rssb-space-64)_*_2)] items-center justify-center rounded-lg bg-subtle p-24">{sample(v.name)}</div>
                <div className="flex flex-col gap-12">
                  {PARTS.filter((part) => v.tokens[s]?.[part]).map((part) => (
                    <TokenLine key={part} part={title(part)} token={v.tokens[s][part]} />
                  ))}
                  {(extra?.(v.name) ?? []).map((x) => (
                    <TokenLine key={x.part} part={x.part} token={x.token} />
                  ))}
                </div>
              </div>
            ))}
            <Fill count={per - line.length} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-24">
      {spec.variants.map((v) => (
        <div key={v.name} className={`${ROW} rounded-xl border border-solid border-default p-32`}>
          <div className="flex w-[calc(var(--rssb-space-64)_*_4)] shrink-0 flex-col gap-16">
            <div className="flex flex-col gap-8">
              <h4 className="m-0 text-highlight-medium text-primary">{titleOf(v.name)}</h4>
            </div>
            <div className="flex h-[calc(var(--rssb-space-64)_*_2)] items-center justify-center rounded-lg bg-subtle p-24">{sample(v.name)}</div>
            {(extra?.(v.name) ?? []).map((x) => (
              <TokenLine key={x.part} part={x.part} token={x.token} />
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-32">
            {rows(states, 3).map((line) => (
              <div key={line[0]} className="flex gap-32">
                {line.map((s) => (
                  <div key={s} className={`${COL} flex flex-col gap-12`}>
                    <span className="border-b border-solid border-default pb-8 text-caption-medium text-primary">{STATE_TITLES[s] ?? titleOf(s)}</span>
                    {PARTS.filter((part) => v.tokens[s]?.[part]).map((part) => (
                      <TokenLine key={part} part={title(part)} token={v.tokens[s][part]} />
                    ))}
                  </div>
                ))}
                <Fill count={3 - line.length} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* A value as a designer reads it: a font stack drops the CSS variable it starts with ("var(--font-dm-sans, "DM Sans"), system-ui" -> ""DM Sans", system-ui"). */
const plainValue = (value: string | undefined) => value?.replace(/^var\(--[\w-]+,\s*([^)]*)\)/, "$1");

/** The tokens a component uses outside its colour table: the spec's shared tokens, plus any the
    module names that the spec leaves out (Button's red focus ring). Colour values are the light theme's. */
export function SharedTokens({ spec, extra = [], exclude = [] }: { spec: Spec; extra?: string[]; exclude?: string[] }) {
  const list: TokenRef[] = [
    ...spec.sharedTokens,
    ...extra.filter((t) => !spec.sharedTokens.some((x) => x.token === t)).map((t) => ({ token: t, var: `--rssb-${t}`, light: /^(bg|text|border|icon)-/.test(t) && !/^[\d.]+(px|rem|ms)$/.test(tokenValue(t) ?? "") ? tokenValue(t) : undefined, value: tokenValue(t) })),
  ].filter((t) => t.token && !exclude.includes(t.token));
  return (
    <div className="flex flex-col">
      {rows(list, 3).map((line) => (
        <ul key={line[0].token} className={`m-0 ${ROW} list-none p-0`}>
          {line.map((t) => (
            <li key={t.token} className={`${COL} flex items-center gap-12 border-t border-solid border-default py-16`}>
              <Swatch token={t.light ? t : undefined} />
              <span className="flex flex-col">
                <span className="font-mono text-label-sm text-primary">{t.token}</span>
                <span className="text-label-sm text-muted">{t.light ? `${t.light} in the light theme` : plainValue(t.value)}</span>
              </span>
            </li>
          ))}
          <Fill count={3 - line.length} />
        </ul>
      ))}
    </div>
  );
}

/* The colour tokens a state's description names (bg-surface, border-soft ...), in order, once each. */
const PART_OF: Record<string, string> = { bg: "fill", border: "edge", text: "text", icon: "icon", shadow: "shadow" };
/** A colour token as a card line: the part it colours (a focus token colours the focus ring), and a note when it is transparent in the light theme. */
function tokenLine(name: string, named?: string): { token: TokenRef; part: string } {
  const kind = name.split("-")[0];
  const part = named ?? (name.includes("focus") ? "focus ring" : PART_OF[kind] ?? kind);
  return { token: { token: name, var: `--rssb-${name}` }, part: isTransparent(tokenValue(name)) ? `${part}: None (transparent) in the light theme` : part };
}
function namedTokens(text: string, parts: Record<string, string> = {}): { token: TokenRef; part: string }[] {
  const seen = new Set<string>();
  const out: { token: TokenRef; part: string }[] = [];
  for (const m of text.matchAll(/\b(bg|border|text|icon|shadow)-[a-z0-9]+(?:-[a-z0-9]+)*\b/g)) {
    const name = m[0];
    if (seen.has(name) || tokenValue(name) === undefined) continue;
    seen.add(name);
    out.push(tokenLine(name, parts[name]));
  }
  return out;
}

/** Every token the colour tables of the spacing frame show: the variants' tables, or the tokens each state's description names. */
export function tableTokenNames(spec: Spec, extra: string[] = []): string[] {
  const fromVariants = spec.variants.flatMap((v) => Object.values(v.tokens).flatMap((parts) => Object.values(parts).map((t) => t.token)));
  const fromStates = spec.variants.length ? [] : spec.states.flatMap((s) => namedTokens(s.behaviour).map((t) => t.token.token));
  return [...new Set([...fromVariants, ...fromStates, ...extra].filter((t): t is string => Boolean(t)))];
}

/** For a component with no variants: one card per state the spec lists, the state drawn on a
    stage beside what changes and the colour tokens it names. */
export function StateTokens({
  spec,
  sample,
  states,
  notes,
  extra = {},
  groups,
  partNames = {},
  titles = {},
}: {
  spec: Spec;
  sample: (state: string) => React.ReactNode;
  states?: string[];
  notes: Record<string, string>;
  /** Tokens a state uses that its spec description does not name (the error text colour). */
  extra?: Record<string, string[]>;
  /** Headings over the cards, when some of them are values and not states (Checkbox: Values, then States). */
  groups?: { title: string; states: string[] }[];
  /** The part a token colours on this component, where its kind alone would mislabel it (text-on-primary is a radio's dot).
      A key "state:token" names it in one state only (text-muted is a select's placeholder at rest, its group headings when open). */
  partNames?: Record<string, string>;
  /** A state's name on this component where the shared name does not fit (a radio is chosen, not ticked). */
  titles?: Record<string, string>;
}) {
  /* In the module's order (the matrix order); the tokens come from the spec's description of each state. */
  const pick = (names: string[]) => names.map((n) => spec.states.find((s) => s.name === n)).filter((s): s is Spec["states"][number] => Boolean(s));
  const list = states ? pick(states) : spec.states;
  if (groups)
    return (
      <div className="flex flex-col gap-40">
        {groups.map((g) => (
          <div key={g.title} className="flex flex-col gap-24">
            <h4 className="m-0 text-highlight-medium text-primary">{g.title}</h4>
            <StateTokens spec={spec} sample={sample} states={g.states} notes={notes} extra={extra} partNames={partNames} titles={titles} />
          </div>
        ))}
      </div>
    );
  return (
    <div className="flex flex-col gap-24">
      {list.map((s) => {
        const parts = { ...partNames, ...Object.fromEntries(Object.entries(partNames).filter(([k]) => k.startsWith(`${s.name}:`)).map(([k, x]) => [k.slice(s.name.length + 1), x])) };
        const named = namedTokens(s.behaviour, parts);
        const tokens = [...named, ...(extra[s.name] ?? []).filter((n) => !named.some((t) => t.token.token === n)).map((n) => tokenLine(n, parts[n]))];
        return (
          <div key={s.name} className={`${ROW} rounded-xl border border-solid border-default p-32`}>
            <div className="flex w-[calc(var(--rssb-space-64)_*_5)] shrink-0 flex-col gap-16">
              <div className="flex flex-col gap-8">
                <h4 className="m-0 text-highlight-medium text-primary">{titles[s.name] ?? STATE_TITLES[s.name] ?? titleOf(s.name)}</h4>
              </div>
              <div className="flex min-h-[calc(var(--rssb-space-64)_*_2)] items-center justify-center rounded-lg bg-subtle p-24">{sample(s.name)}</div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-24">
              <p className="m-0 text-content-regular text-secondary">{notes[s.name] ?? ""}</p>
              {tokens.length ? (
                <div className="flex flex-col gap-16">
                  {rows(tokens, 3).map((line) => (
                    <div key={line[0].token.token} className="flex gap-32">
                      {line.map((t) => (
                        <span key={t.token.token} className={COL}>
                          <TokenLine part={t.part} token={t.token} />
                        </span>
                      ))}
                      <Fill count={3 - line.length} />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- 07 don'ts and do's ---------- */

function Verdict({ kind }: { kind: "dont" | "do" }) {
  return kind === "dont" ? (
    <span className="flex items-center gap-8 text-content-accent text-error">
      <Icon name="close-circle" size={20} variant="bold" />
      Don&apos;t
    </span>
  ) : (
    <span className="flex items-center gap-8 text-content-accent text-success">
      <Icon name="tick-circle" size={20} variant="bold" />
      Do
    </span>
  );
}

/** A live example (or its code, when the mistake cannot be drawn) on a stage with a verdict bar. */
function Example({ kind, title, text, live, code, showCode = true }: { kind: "dont" | "do"; title: string; text?: string; live?: React.ReactNode; code?: string; showCode?: boolean }) {
  return (
    <div className={`${COL} flex flex-col gap-16`}>
      <div className="flex flex-col gap-0 overflow-hidden rounded-xl bg-subtle">
        <div className="flex min-h-[calc(var(--rssb-space-64)_*_4)] items-center justify-center p-40">
          {live ? (
            <div className="flex w-full justify-center rounded-lg bg-surface p-32 shadow-subtle">{live}</div>
          ) : (
            <pre className="m-0 w-full overflow-hidden whitespace-pre-wrap break-words font-mono text-label-sm text-secondary">{code}</pre>
          )}
        </div>
        <span aria-hidden="true" className={`h-4 w-full ${kind === "dont" ? "bg-error" : "bg-success"}`} />
      </div>
      <div className="flex flex-col gap-8">
        <Verdict kind={kind} />
        <h4 className="m-0 text-highlight-medium text-primary">{title}</h4>
        {text ? <p className="m-0 text-content-regular text-secondary">{text}</p> : null}
      </div>
      {live && code && showCode ? <CodeBlock code={code} /> : null}
    </div>
  );
}

/* A title as people read it: the md's "(review only)" note is for reviewers, not designers. */
const shown = (title: string) => title.replace(/\s*\(review only\)$/i, "");

export type LiveExamples = {
  bad: Record<string, React.ReactNode>;
  fix: Record<string, React.ReactNode>;
  good: Record<string, React.ReactNode>;
  /** Do's that take a row of their own (a banner across a page). */
  wide?: string[];
  /** Designer-facing text in place of the md's, keyed by the example's title, where the md's text is written for developers. */
  text?: Record<string, string>;
  /** The same for the text under "The fix", keyed by the Don't's title. */
  fixText?: Record<string, string>;
};

/** The Do's two to a row, except the ones the module marks wide (a banner across a page), which take a row of their own. */
function doRows<T extends { title: string }>(items: T[], wide: string[]): T[][] {
  const out: T[][] = [];
  let line: T[] = [];
  for (const g of items) {
    if (wide.includes(g.title)) {
      if (line.length) out.push(line);
      out.push([g]);
      line = [];
    } else {
      line.push(g);
      if (line.length === 2) {
        out.push(line);
        line = [];
      }
    }
  }
  if (line.length) out.push(line);
  return out;
}

export function DontsDosFrame({ spec, md, live }: { spec: DocSpec; md: MdDoc; live: LiveExamples }) {
  const wide = live.wide ?? [];
  return (
    <Frame slug="donts-dos" spec={spec} lead="The mistakes to avoid come first, each beside its fix. Then the patterns to copy.">
      <Block title="Don'ts" lead={`${md.bad.length} mistakes, each with the fix on its right.`}>
        <div className="flex flex-col gap-64">
          {md.bad.map((b) => (
            <article key={b.title} className={ROW}>
              <Example kind="dont" title={shown(b.title)} text={live.text?.[b.title] ?? b.text} live={live.bad[b.title]} code={b.code} />
              <Example kind="do" title="The fix" text={live.fixText?.[b.title] ?? b.fixText} live={live.fix[b.title]} code={b.fixCode} />
            </article>
          ))}
        </div>
      </Block>
      <Block title="Do's" lead={`${md.good.length} patterns from RSSB screens.`}>
        <div className="flex flex-col gap-64">
          {doRows(md.good, wide).map((line) => (
            <div key={line[0].title} className={ROW}>
              {line.map((g) => (
                <Example key={g.title} kind="do" title={shown(g.title)} text={live.text?.[g.title] ?? g.text} live={live.good[g.title]} code={g.code} showCode={false} />
              ))}
              <Fill count={wide.includes(line[0].title) ? 0 : 2 - line.length} />
            </div>
          ))}
        </div>
      </Block>
    </Frame>
  );
}

/* ---------- 08 RSSB screens ---------- */

export type Screen = { title: string; note: string; node: React.ReactNode };

/* Who the screens shown are for, from their titles ("Member: …", "Employer: …", "Staff: …"), in that order. */
const AUDIENCES: [string, string][] = [
  ["member", "members"],
  ["employer", "employers"],
  ["staff", "staff"],
];
function audienceOf(screens: Screen[]) {
  const shown = AUDIENCES.filter(([k]) => screens.some((s) => s.title.toLowerCase().startsWith(`${k}:`))).map(([, word]) => word);
  return listOf(shown.length ? shown : ["people"]);
}

export function ScreensFrame({ spec, screens }: { spec: DocSpec; screens: Screen[] }) {
  return (
    <Frame slug="rssb-screens" spec={spec} lead={`${spec.name} inside the RSSB app shell at desktop width, as ${audienceOf(screens)} see it.`}>
      {screens.map((s) => (
        <Block key={s.title} title={s.title} lead={s.note}>
          <div className="rounded-xl bg-subtle p-40">
            <div className="overflow-hidden rounded-lg border border-solid border-default bg-page shadow-float">{s.node}</div>
          </div>
        </Block>
      ))}
    </Frame>
  );
}

/* ---------- 09 footer ---------- */

export function FooterFrame({ spec, date, kind = "Component" }: { spec: DocSpec; date: string; /** What the page documents: "Component" or "Foundation". */ kind?: string }) {
  const f = frameOf(spec, "footer");
  return (
    <section data-frame={frameKey(f)} id={`frame-${f.slug}`} aria-label={`${spec.name} / ${f.n} ${f.title}`} className="figma-frame overflow-hidden rounded-xl bg-surface">
      <div className="flex items-center justify-between gap-32 p-64">
        <div className="flex items-center gap-16">
          <Logo />
          <span className="flex flex-col">
            <span className="text-content-accent text-primary">RSSB Design System</span>
            <span className="text-caption-regular text-secondary">Rwanda Social Security Board</span>
          </span>
        </div>
        <dl className="m-0 flex gap-64">
          <div className="flex flex-col gap-4">
            <dt className="text-caption-regular text-muted">{kind}</dt>
            <dd className="m-0 text-content-accent text-primary">{spec.name}</dd>
          </div>
          <div className="flex flex-col gap-4">
            <dt className="text-caption-regular text-muted">Generated</dt>
            <dd className="m-0 text-content-accent text-primary">{date}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export { plain };
