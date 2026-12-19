/**
 * Illustration's Figma documentation page, from the live /foundations/illustration page (its lead,
 * the recipe, the set with each drawing's title and use, the empty-state example, the motion,
 * placement and format lists, the empty states without art) and DESIGN.md "Illustration" (its rules).
 * Each drawing is the RSSB illustration component itself, drawn from the system's own parts and
 * tokens, so its fills and strokes bind to the colour variables like any other layer. Frames 03 and
 * 04 are the set in the light and the dark theme: the pair the dark check compares.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { ComponentType } from "react";
import { Block, CodeBlock, Fill, Frame, HeroFrame, LEAD, rows, type DocSpec, type Feature } from "../_lib/frames";
import { DesignBlocks, Mono, Para, RuleList, Rows, type FoundationFrame } from "../_lib/foundation";
import { designSection, jsxText, siteLead, siteList, siteSection } from "../_lib/site";
import * as SetParts from "@/registry/illustrations";
import { Icon, type IconName } from "@/registry/ui/icon";
import { ClaimsFirstVisit } from "../../foundations/illustration/_examples/in-empty-state";
import type { Theme } from "@/lib/rssb";

export const NAME = "Illustration";
export const PAGE = "/foundations/illustration";
export const FRAMES: FoundationFrame[] = [
  { slug: "overview", title: "Overview", tag: "Foundation" },
  { slug: "recipe", title: "Recipe", tag: "Guidelines" },
  { slug: "set", title: "The set", tag: "Set" },
  { slug: "set-dark", title: "The set on the dark theme", tag: "Set" },
  { slug: "in-empty-state", title: "In an empty state", tag: "Usage" },
  { slug: "without-art", title: "Empty states without art", tag: "Usage" },
  { slug: "usage", title: "Using illustration", tag: "Guidelines" },
  { slug: "footer", title: "Footer", tag: "Foundation" },
];

const ID = "illustration";
type Drawing = { id: string; name: string; title: string; use: string };
type IllustrationProps = { active?: boolean; className?: string };
const DRAWINGS = SetParts as unknown as Record<string, ComponentType<IllustrationProps>>;

/** The set, in the site's order: id, component name, title and use. */
const set = () => siteList(ID, "SET") as Drawing[];
const drawing = (d: Drawing, active = false) => {
  const C = DRAWINGS[d.name];
  return C ? <C active={active} /> : null;
};
/** A table's column labels and caption as the site writes them in a section's content. */
const labels = (content: string) => [...content.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
const caption = (content: string) => /caption="([^"]+)"/.exec(content)?.[1] ?? "";

/* ---------- 01 overview ---------- */

function IllustrationSpecimen() {
  const shown = ["no-claims", "could-not-load"];
  return (
    <div className="flex w-full items-center justify-center gap-16 rounded-xl bg-subtle p-32">
      {set()
        .filter((d) => shown.includes(d.id))
        .map((d) => (
          <div key={d.id} className="flex rounded-lg bg-surface p-12">
            {drawing(d)}
          </div>
        ))}
    </div>
  );
}

function features(): Feature[] {
  const recipe = siteList(ID, "RECIPE");
  const standIns = siteList(ID, "STAND_INS");
  return [
    { icon: "category", value: String(set().length), title: "drawings in the set", detail: `${set().map((d) => d.title).join(", ")}.` },
    { icon: "setting-2", value: String(recipe.length), title: "parts of the recipe", detail: `${recipe[0].does}.` },
    { icon: "eye", value: String(standIns.length), title: "empty states without art", detail: `${standIns.map((s) => s.label).join("; ")}.` },
  ];
}

/* ---------- 03 and 04 the set ---------- */

function DrawingCard({ d }: { d: Drawing }) {
  return (
    <div className="flex min-w-0 flex-1 basis-0 flex-col overflow-hidden rounded-lg border border-solid border-default bg-surface">
      <div className="flex justify-center p-16">{drawing(d)}</div>
      <div className="flex flex-col gap-4 border-t border-solid border-default p-16">
        <span className="text-content-bold text-primary">{d.title}</span>
        <span className="text-caption-regular text-secondary">{d.use}</span>
        <Mono className="text-secondary">{d.name}</Mono>
      </div>
    </div>
  );
}

function SetFrame({ spec, theme }: { spec: DocSpec; theme: Theme }) {
  // The site's description counts the drawings in a word and asks the reader to point at one: here
  // the count is the set's own and there is nothing to point at.
  const words = jsxText(siteSection(ID, "set").description).replace(/^\w+ drawings/, `${set().length} drawings`).replace(/\s*Point at[^.]*\.\s*$/, "");
  return (
    <Frame
      slug={theme === "dark" ? "set-dark" : "set"}
      spec={spec}
      theme={theme === "dark" ? "dark" : undefined}
      lead={theme === "dark" ? "The same drawings on the dark theme: each part takes its token's dark value, so the set needs no second drawing." : words}
    >
      <div className="flex flex-col gap-16">
        {rows(set(), 3).map((line) => (
          <div key={line[0].id} className="flex gap-16">
            {line.map((d) => (
              <DrawingCard key={d.id} d={d} />
            ))}
            <Fill count={3 - line.length} />
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ---------- 06 empty states without art ---------- */

function StandIns() {
  const standIns = siteList(ID, "STAND_INS") as { id: string; label: string; icon: IconName; circle: string }[];
  // The site draws the empty one in bulk and the other two linear.
  const variant = (id: string) => (id === "empty" ? "bulk" : "linear");
  return (
    <div className="flex gap-16">
      {standIns.map((s) => (
        <div key={s.id} className="flex min-w-0 flex-1 basis-0 flex-col items-center gap-12 rounded-lg border border-solid border-default bg-surface p-24 text-center">
          <span aria-hidden="true" className={`flex size-empty-state-media items-center justify-center rounded-full ${s.circle}`}>
            <Icon name={s.icon} size={24} variant={variant(s.id)} />
          </span>
          <span className="text-caption-regular text-secondary">{s.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- the page ---------- */

export function Doc({ spec }: { spec: DocSpec }) {
  const design = designSection("Illustration");
  const s = (id: string) => siteSection(ID, id);
  const recipe = siteList(ID, "RECIPE");
  const recipeCols = labels(s("recipe").content);
  const where = s("where");
  const whereCols = labels(where.content);
  const whereRows = rows(where.cells, 2);
  const callout = /<Callout[^>]*title="([^"]+)">([\s\S]*?)<\/Callout>/.exec(s("empty-state-icon").content);
  const example = readFileSync(path.join(process.cwd(), "app", "foundations", ID, "_examples", "in-empty-state.tsx"), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
  return (
    <>
      <HeroFrame spec={spec} groupTitle="Foundations" crumbs={["Foundations"]} description={[siteLead(ID), ...design.intro]} art={<IllustrationSpecimen />} glance={features()} />

      <Frame slug="recipe" spec={spec} lead={s("recipe").description}>
        <Block title={caption(s("recipe").content)}>
          <Rows
            columns={recipeCols.map((title) => ({ title, className: "min-w-0 flex-1 basis-0" }))}
            items={recipe}
            rowKey={(r) => r.key}
            cell={(r, i) => <span>{i === 0 ? r.does : r.never}</span>}
          />
        </Block>
      </Frame>

      <SetFrame spec={spec} theme="light" />
      <SetFrame spec={spec} theme="dark" />

      <Frame slug="in-empty-state" spec={spec} lead={s("in-empty-state").description}>
        <div className="flex flex-col gap-48">
          <div className="flex justify-center rounded-xl border border-solid border-default bg-surface p-48">
            <div className="flex w-[calc(var(--rssb-space-64)_*_10)]">
              <ClaimsFirstVisit />
            </div>
          </div>
          <div className="flex gap-48">
            <div className="flex min-w-0 flex-1 basis-0 flex-col items-center gap-12">
              <div className="flex rounded-lg bg-subtle p-16">{drawing(set()[0])}</div>
              <span className="text-caption-regular text-secondary">At rest</span>
            </div>
            <div className="flex min-w-0 flex-1 basis-0 flex-col items-center gap-12">
              <div className="flex rounded-lg bg-subtle p-16">{drawing(set()[0], true)}</div>
              <span className="text-caption-regular text-secondary">While the main action is hovered or focused</span>
            </div>
          </div>
          <CodeBlock code={example} />
        </div>
      </Frame>

      <Frame slug="without-art" spec={spec} lead={s("empty-state-icon").description}>
        <div className="flex flex-col gap-32">
          <StandIns />
          {callout ? (
            <div className="flex flex-col gap-8 rounded-lg bg-subtle p-24">
              <span className="text-content-bold text-primary">{callout[1]}</span>
              <Para className={LEAD}>{jsxText(callout[2])}</Para>
            </div>
          ) : null}
        </div>
      </Frame>

      <Frame slug="usage" spec={spec} lead={where.description}>
        <Block title={caption(where.content)}>
          <Rows
            columns={whereCols.map((title) => ({ title, className: "min-w-0 flex-1 basis-0" }))}
            items={whereRows}
            rowKey={(r) => r.join("|")}
            cell={(r, i) => <span>{r[i]}</span>}
          />
        </Block>
        <Block title={s("motion").title}>
          <RuleList rules={s("motion").items} />
        </Block>
        <Block title={s("format").title}>
          <RuleList rules={s("format").items} />
        </Block>
        <DesignBlocks design={design} />
      </Frame>
    </>
  );
}
