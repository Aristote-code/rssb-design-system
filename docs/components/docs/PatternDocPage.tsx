import { readFileSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { Chip, DocTable } from "./DocTable";
import { DocPage } from "./DocPage";
import { Example } from "./Example";
import type { TocItem } from "./OnThisPage";
import { H2, P, PageHeader } from "./Typography";
import { Screen, screenOf } from "@/app/components/_patterns/shell";

/**
 * A pattern page: one RSSB screen type built from one page layout (L1-L12). A pattern is a
 * composition, not a component, so it has no registry source and no spec-meta file: the page is
 * app/components/<id>/page.tsx, listed through GUIDES in lib/nav.ts, and its rules for agents are
 * specs/<id>.md (read by check:docs and test:lint-usage like every spec). tests/<id>.test.mjs
 * (with the _pattern.mjs helper) checks the page and keeps the Don'ts of the page and the .md the same.
 *
 * Order, the same on every pattern page:
 * 1. one line: what the screen is for, and its layout (linked to Page layouts);
 * 2. each screen as the real page it is (app/screens/<pattern>/<example>, listed in the pattern's
 *    _screens.ts), in a frame at 1440 scaled to the column, or at 390, with "Open full page";
 * 3. Don'ts, first and longest: each one checkable, tagged lint, render or review, with its rule id;
 * 4. Do's, anatomy, states, breakpoints, writing, accessibility;
 * 5. the prompts the pattern answers.
 */

/** Who or what catches a Don't: `lint` (static, from the source), `render` (in a browser), `review` (a person or agent reading it). */
export type PatternCheck = "lint" | "render" | "review";

export type PatternDont = { rule: string; check: PatternCheck; text: ReactNode };

/** An example: a screen (its id is a key of the pattern's _screens.ts; the preview is the real page) or, with render, a part drawn in place (a state of the table). */
export type PatternExample = { id: string; title: string; notes?: ReactNode[]; a11y?: ReactNode; code: string; render?: ReactNode };

export type Pattern = {
  id: string;
  title: string;
  /** What the screen is for, in one sentence, without the layout (added from `layout`). */
  purpose: string;
  layout: { code: string; name: string; anchor: string };
  /** The screen at 1280, then at 390, then any more variants (other users of the same pattern). */
  examples: PatternExample[];
  donts: PatternDont[];
  dos: ReactNode[];
  anatomy: { part: string; what: ReactNode }[];
  /** Which parts the anatomy uses, in order, as the code reads them. */
  states: { state: string; what: ReactNode; example?: PatternExample }[];
  breakpoints: { width: string; what: ReactNode }[];
  writing: ReactNode[];
  a11y: ReactNode[];
  prompts: { prompt: string; build: ReactNode }[];
  /** Extra sections between Do's and Anatomy (a decision table). */
  extra?: { id: string; title: string; body: ReactNode }[];
};

/**
 * Source of an example for the Code tab, written as product code (registry paths become the
 * product's components/ui paths). With `fn`, only that exported function and the imports it uses.
 */
export function patternSource(id: string, file: string, fn?: string) {
  const raw = readFileSync(path.join(process.cwd(), "app", "components", id, "_examples", `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)/g, "@/components/$1");
  if (!fn) return raw.trimEnd();
  let start = raw.indexOf(`export function ${fn}(`);
  if (start < 0) throw new Error(`patternSource: ${file}.tsx has no export function ${fn}`);
  // The function runs to its closing brace at the start of a line; its comment just above it comes with it.
  const close = raw.indexOf("\n}\n", start);
  const end = close < 0 ? raw.length : close + 2;
  const before = raw.slice(0, start);
  const comment = /\/\*[\s\S]*?\*\/\n$/.exec(before);
  if (comment) start -= comment[0].length;
  const body = raw.slice(start, end).trimEnd();
  // The file's top-level constants it reads, then the imports both use.
  const consts = [...raw.matchAll(/^const (\w+)[\s\S]*?;\n(?=\n|export|const|\/\*)/gm)].filter((m) => new RegExp(`\\b${m[1]}\\b`).test(body)).map((m) => m[0].trimEnd());
  const uses = [body, ...consts].join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
  const head = raw.split("\n").filter((l) => l.startsWith('"use client"'));
  const imports = raw.match(/^import [\s\S]*?;$/gm) ?? [];
  const used = imports
    .map((imp) => {
      const names = (/\{([^}]+)\}/.exec(imp)?.[1] ?? "").split(",").map((n) => n.trim()).filter(Boolean);
      const def = /^import (?:\* as )?(\w+)/.exec(imp)?.[1];
      if (def && def !== "type" && new RegExp(`\\b${def}\\b`).test(uses)) return imp;
      const keep = names.filter((n) => new RegExp(`\\b${n.replace(/^type\s+/, "")}\\b`).test(uses));
      if (!keep.length) return null;
      return imp.replace(/\{[^}]+\}/, `{ ${keep.join(", ")} }`);
    })
    .filter(Boolean);
  return [...head, ...(head.length ? [""] : []), ...used, "", ...consts, ...(consts.length ? [""] : []), body].join("\n").trimEnd();
}

const CHECK_WORD: Record<PatternCheck, string> = { lint: "lint", render: "render", review: "review" };

export function PatternDocPage({ pattern: p }: { pattern: Pattern }) {
  const href = `/components/${p.id}`;
  const toc: TocItem[] = [
    { id: "examples", title: "Examples", level: 2 },
    { id: "donts", title: "Don'ts", level: 2 },
    { id: "dos", title: "Do's", level: 2 },
    ...(p.extra ?? []).map((x) => ({ id: x.id, title: x.title, level: 2 as const })),
    { id: "anatomy", title: "Anatomy", level: 2 },
    { id: "states", title: "States", level: 2 },
    { id: "breakpoints", title: "Breakpoints", level: 2 },
    { id: "writing", title: "Writing", level: 2 },
    { id: "accessibility", title: "Accessibility", level: 2 },
    { id: "prompts", title: "Prompts this pattern answers", level: 2 },
  ];
  const counts = (["lint", "render", "review"] as const).map((c) => `${p.donts.filter((d) => d.check === c).length} ${c}`).join(", ");
  return (
    <DocPage href={href} toc={toc} rail={false}>
      <PageHeader
        eyebrow="Patterns"
        title={p.title}
        lead={
          <>
            {p.purpose} Layout:{" "}
            <a href={`/components/page-layouts#${p.layout.anchor}`} className="prose-a" data-pattern-layout={p.layout.code}>
              {p.layout.code} {p.layout.name}
            </a>
            , inside the{" "}
            <a href="/components/app-shell" className="prose-a">
              App shell
            </a>
            .
          </>
        }
      />

      <H2 id="examples">Examples</H2>
      <P>Each example is a real page in the product&apos;s App shell, drawn here at its window width and scaled to fit. The code is the page&apos;s content: in a product it sits inside the AppShell of the product&apos;s layout, so the shell is not repeated in each page.</P>
      {p.examples.map((e) => {
        const screen = screenOf(p.id, e.id);
        return (
          <Example key={e.id} id={e.id} title={e.title} notes={e.notes} a11y={e.a11y} code={e.code} label={e.title} fullPage={screen?.path}>
            {screen ? <Screen pattern={p.id} example={e.id} /> : e.render}
          </Example>
        );
      })}

      <H2 id="donts">Don&apos;ts</H2>
      <P>
        {p.donts.length} rules ({counts}). <Chip>lint</Chip> is caught in the source, <Chip>render</Chip> in a browser, <Chip>review</Chip> by a person or agent reading the screen. The checker reports
        each finding with its rule id.
      </P>
      <DocTable
        caption={`${p.title}: don'ts`}
        columns={[{ label: "Don't", width: "62%" }, { label: "Caught by", width: "12%" }, { label: "Rule" }]}
        rows={p.donts.map((d) => ({
          key: d.rule,
          cells: [
            <span key="t" data-dont={d.rule} data-check={d.check}>
              {d.text}
            </span>,
            <Chip key="c">{CHECK_WORD[d.check]}</Chip>,
            <Chip key="r">{d.rule}</Chip>,
          ],
        }))}
      />

      <H2 id="dos">Do&apos;s</H2>
      <ul className="prose-ul">
        {p.dos.map((d, i) => (
          <li key={i}>{d}</li>
        ))}
      </ul>

      {(p.extra ?? []).map((x) => (
        <div key={x.id}>
          <H2 id={x.id}>{x.title}</H2>
          {x.body}
        </div>
      ))}

      <H2 id="anatomy">Anatomy</H2>
      <P>Top to bottom, in this order. Use these components and no others for these jobs.</P>
      <DocTable caption={`${p.title}: anatomy`} columns={[{ label: "Part", width: "28%" }, { label: "What it is" }]} rows={p.anatomy.map((a, i) => ({ key: `${i}`, cells: [`${i + 1}. ${a.part}`, a.what] }))} />

      <H2 id="states">States</H2>
      <DocTable caption={`${p.title}: states`} columns={[{ label: "State", width: "22%" }, { label: "What the screen shows" }]} rows={p.states.map((s) => ({ key: s.state, cells: [s.state, s.what] }))} />
      {p.states
        .filter((s) => s.example)
        .map(({ example: e }) => (
          <Example key={e!.id} id={e!.id} title={e!.title} notes={e!.notes} a11y={e!.a11y} code={e!.code} label={e!.title}>
            {e!.render}
          </Example>
        ))}

      <H2 id="breakpoints">Breakpoints</H2>
      <DocTable caption={`${p.title}: breakpoints`} columns={[{ label: "Width", width: "22%" }, { label: "What changes" }]} rows={p.breakpoints.map((b) => ({ key: b.width, cells: [b.width, b.what] }))} />

      <H2 id="writing">Writing</H2>
      <ul className="prose-ul">
        {p.writing.map((d, i) => (
          <li key={i}>{d}</li>
        ))}
      </ul>

      <H2 id="accessibility">Accessibility</H2>
      <ul className="prose-ul">
        {p.a11y.map((d, i) => (
          <li key={i}>{d}</li>
        ))}
      </ul>

      <H2 id="prompts">Prompts this pattern answers</H2>
      <P>
        A request like one of these gets this pattern and its layout. A request that fits no pattern gets the closest one and an <code className="inline-code">RSSB-GAP</code> marker where it does not
        fit; never a new layout.
      </P>
      <DocTable
        caption={`${p.title}: prompts`}
        columns={[{ label: "Prompt", width: "34%" }, { label: "What to build" }]}
        rows={p.prompts.map((x) => ({ key: x.prompt, cells: [<span key="p" data-prompt="">{`"${x.prompt}"`}</span>, x.build] }))}
      />
    </DocPage>
  );
}
