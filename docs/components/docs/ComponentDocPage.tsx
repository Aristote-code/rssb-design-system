import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Callout } from "./Callout";
import { ComponentPreview } from "./ComponentPreview";
import { Chip, CellText, DocTable } from "./DocTable";
import { DocPage } from "./DocPage";
import { Example } from "./Example";
import { InheritedProps } from "./InheritedProps";
import { InstallSteps } from "./InstallSteps";
import type { TocItem } from "./OnThisPage";
import { PropsTable, type PropRow } from "./PropsTable";
import { SizeSpecTable } from "./SizeSpecTable";
import { SourceBlock } from "./SourceBlock";
import { Code, H2, H3, P, PageHeader } from "./Typography";
import { VariantMatrix } from "./VariantMatrix";

/**
 * The component page, data-driven (the anatomy of the Button page): header, preview,
 * installation, usage, examples, sizes matrix + size spec, states matrix + colour tokens,
 * accessibility and API reference (own and inherited props, then any other parts).
 *
 * Facts come from specs/<id>.spec.json (generated from the component source and its meta file)
 * and the source itself; the page passes only what a spec cannot know: live examples, the
 * usage snippet and its rules, how to draw one cell of a matrix, and the props of any other parts.
 * There is no FAQ: a rule goes in `usage.guidance` (or the component's specs/<id>.md), stated as a rule.
 * Server component.
 */

type Spec = {
  name: string;
  title?: string;
  id: string;
  status: string;
  summary: string;
  element: string;
  import: { dependencies: string[] };
  props: { name: string; type: string; default: unknown; required: boolean; source: "own" | "inherited"; description: string }[];
  variants: { name: string; default: boolean; intent?: string; tokens: Record<string, { background: { token: string | null }; label: { token: string | null }; border?: { token: string | null } }> }[];
  sizes: { name: string; default: boolean; use: string }[];
  states: { name: string; trigger?: string; behaviour?: string }[];
  accessibility: string[];
};

export type ComponentExample = {
  id: string;
  title: string;
  /** Groups the examples under a heading of their own (an h2 after the plain examples): the first example of a section starts it. */
  section?: { id: string; title: string };
  notes?: ReactNode | ReactNode[];
  a11y?: ReactNode;
  code: string;
  render: ReactNode;
};

/** How a matrix cell is drawn: forced is set for the hover, pressed and focus-visible columns. */
export type CellRenderer = (cell: { variant: string; size?: string; state?: string; forced?: { style?: CSSProperties; "data-force-state"?: string } }) => ReactNode;

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

export function loadSpec(id: string): Spec {
  return JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", `${id}.spec.json`), "utf8"));
}

const fmt = (v: unknown) => (v === null || v === undefined ? undefined : typeof v === "string" ? `"${v}"` : String(v));
const propRow = (p: Spec["props"][number]): PropRow => ({
  prop: p.name,
  type: p.type.split(" | "),
  ...(fmt(p.default) ? { default: fmt(p.default) } : {}),
  required: p.required,
  description: p.description,
});

export function ComponentDocPage({
  id,
  hero,
  usage,
  examples = [],
  cell,
  api,
}: {
  id: string;
  hero: { code: string; render: ReactNode };
  usage: { path: string; code: string; intro: ReactNode; guidance?: ReactNode[] };
  examples?: ComponentExample[];
  /** Draws one cell of the sizes and states matrices; without it the matrices are left out. */
  cell?: CellRenderer;
  /** More API reference after the main props: the props of the component's other parts. */
  api?: ReactNode;
}) {
  const spec = loadSpec(id);
  const title = spec.title ?? spec.name;
  const href = `/components/${id}`;
  const variants = spec.variants.map((v) => ({ id: v.name, label: v.name }));
  const sizes = spec.sizes.map((s) => ({ id: s.name, label: s.name }));
  const states = spec.states.map((s) => ({ id: s.name, label: s.name }));
  const own = spec.props.filter((p) => p.source === "own");
  const inherited = spec.props.filter((p) => p.source === "inherited");
  const hasSizeTokens = sizes.length > 0 && existsSync(path.join(process.cwd(), "app", "tokens.css")) && read("app/tokens.css").includes(`--rssb-${id}-${sizes[0].id}-height`);

  const forced = (variant: string, state: string) => {
    const t = spec.variants.find((v) => v.name === variant)?.tokens[state === "focus-visible" ? "default" : state];
    if (state === "focus-visible") return { "data-force-state": "focus" };
    if ((state === "hover" || state === "pressed") && t) {
      return {
        "data-force-state": state,
        style: { backgroundColor: t.background.token ? `var(--rssb-${t.background.token})` : "transparent", color: t.label.token ? `var(--rssb-${t.label.token})` : undefined },
      };
    }
    return undefined;
  };

  const toc: TocItem[] = [
    { id: "installation", title: "Installation", level: 2 },
    { id: "usage", title: "Usage", level: 2 },
    ...(examples.length || (cell && (sizes.length || states.length)) ? [{ id: "examples", title: "Examples", level: 2 as const }] : []),
    ...examples.flatMap((e, i) => [
      ...(e.section && e.section.id !== examples[i - 1]?.section?.id ? [{ id: e.section.id, title: e.section.title, level: 2 as const }] : []),
      { id: e.id, title: e.title, level: 3 as const },
    ]),
    ...(cell && sizes.length ? [{ id: "sizes", title: "Sizes", level: 3 as const }] : []),
    ...(cell && states.length > 1 ? [{ id: "states", title: "States", level: 3 as const }] : []),
    ...(spec.accessibility.length ? [{ id: "accessibility", title: "Accessibility", level: 2 as const }] : []),
    { id: "api-reference", title: "API reference", level: 2 },
    { id: `${id}-props`, title: spec.name, level: 3 },
    ...(api ? [{ id: `${id}-parts`, title: "Other parts", level: 3 as const }] : []),
  ];

  return (
    <DocPage href={href} toc={toc}>
      <PageHeader eyebrow="Components" title={title} lead={spec.summary} />

      <div className="mt-24">
        <ComponentPreview code={hero.code} label={title}>
          {hero.render}
        </ComponentPreview>
      </div>

      <H2 id="installation">Installation</H2>
      <InstallSteps id={id} />

      <H2 id="usage">Usage</H2>
      <P>{usage.intro}</P>
      <SourceBlock path={usage.path} code={usage.code} />
      {usage.guidance?.length ? (
        <ul className="prose-ul">
          {usage.guidance.map((g, i) => (
            <li key={i}>{g}</li>
          ))}
        </ul>
      ) : null}

      {(examples.length > 0 || (cell && (sizes.length > 0 || states.length > 1))) && <H2 id="examples">Examples</H2>}
      {examples.map((e, i) => (
        <Fragment key={e.id}>
          {e.section && e.section.id !== examples[i - 1]?.section?.id ? <H2 id={e.section.id}>{e.section.title}</H2> : null}
          <Example id={e.id} title={e.title} notes={e.notes} a11y={e.a11y} code={e.code} label={e.title}>
            {e.render}
          </Example>
        </Fragment>
      ))}

      {cell && sizes.length > 0 && (
        <Example
          id="sizes"
          title="Sizes"
          notes={spec.sizes.map((s) => (
            <>
              <Code>{s.name}</Code>
              {s.default ? " (default)" : ""}: {s.use}
            </>
          ))}
          code={(variants.length ? variants : [{ id: "default", label: "default" }])
            .map((v) => sizes.map((s) => `<${spec.name}${v.id !== "default" ? ` variant="${v.id}"` : ""} size="${s.id}" />`).join("\n"))
            .join("\n\n")}
          label={`${spec.name} variants by size`}
          after={hasSizeTokens ? <SizeSpecTable component={`rssb-${id}`} caption={`${spec.name} size specification`} sizes={sizes} /> : undefined}
        >
          <VariantMatrix
            caption={`${spec.name} variants by size`}
            rows={variants.length ? variants : [{ id: "default", label: "default" }]}
            columns={sizes}
            cell={(v, s) => cell({ variant: v, size: s })}
          />
        </Example>
      )}

      {cell && states.length > 1 && (
        <Example
          id="states"
          title="States"
          notes={spec.states.map((s) => (
            <>
              <Code>{s.name}</Code>: {s.trigger} {s.behaviour}
            </>
          ))}
          code={`// Hover, focus-visible and pressed follow the pointer and keyboard; the table draws them statically.`}
          label={`${spec.name} states`}
          after={
            spec.variants.length ? (
              <DocTable
                caption={`${spec.name} colour tokens by variant and state`}
                columns={[{ label: "Variant · state", width: "28%" }, { label: "Fill", width: "38%" }, { label: "Label", width: "34%" }]}
                rows={spec.variants.flatMap((v) =>
                  Object.entries(v.tokens)
                    .filter(([state]) => state !== "focus-visible" && state !== "loading")
                    .map(([state, t]) => ({
                      key: `${v.name}-${state}`,
                      cells: [
                        <CellText key="n">
                          {v.name} · {state}
                        </CellText>,
                        <Chip key="f">{t.background.token ?? "transparent"}</Chip>,
                        <Chip key="l">{t.label.token ?? "inherit"}</Chip>,
                      ],
                    })),
                )}
              />
            ) : undefined
          }
        >
          <VariantMatrix
            caption={`${spec.name} variants by state`}
            rows={variants.length ? variants : [{ id: "default", label: "default" }]}
            columns={states}
            cell={(v, s) => cell({ variant: v, state: s, forced: forced(v, s) })}
          />
        </Example>
      )}

      {spec.accessibility.length > 0 && (
        <>
          <H2 id="accessibility">Accessibility</H2>
          <Callout title="Accessibility" label={`Accessibility: ${spec.name}`}>
            <ul className="list-disc pl-16">
              {spec.accessibility.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </Callout>
        </>
      )}

      <H2 id="api-reference">API reference</H2>
      <H3 id={`${id}-props`}>{spec.name}</H3>
      <P>
        Based on the <Code>{`<${spec.element}>`}</Code> element. Props marked with an asterisk are required.
      </P>
      <PropsTable rows={own.map(propRow)} caption={`${spec.name} props`} />
      <InheritedProps
        from={`<${spec.element}>`}
        rows={inherited.map(propRow)}
        note={
          <>
            Also accepts the global HTML attributes (such as <Code>id</Code>, <Code>className</Code> and <Code>data-*</Code>) and
            every React event handler.
          </>
        }
      />

      {api && (
        <>
          <H3 id={`${id}-parts`}>Other parts</H3>
          {api}
        </>
      )}
    </DocPage>
  );
}
