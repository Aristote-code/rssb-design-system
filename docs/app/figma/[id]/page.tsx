/**
 * Figma documentation page for one component or foundation: up to nine frames (1440 wide, a wide matrix 1920) on a neutral canvas, made from
 * specs/<id>.spec.json, specs/<id>.md and the live registry component. Sent to Figma as a Code
 * Layer (scripts/figma-export.mjs <id> writes it as a static folder), then Extract designs turns
 * each frame into editable layers. Not in the nav, search, llms or sitemap; not indexed.
 * A frame whose data a component does not have is left out, and the others are numbered in order.
 */
import type * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COMPONENT_GROUP_TITLES } from "@/lib/nav";
import * as alert from "../_components/alert";
import * as amountInput from "../_components/amount-input";
import * as badge from "../_components/badge";
import * as button from "../_components/button";
import * as buttonGroup from "../_components/button-group";
import * as checkbox from "../_components/checkbox";
import * as combobox from "../_components/combobox";
import * as datePicker from "../_components/date-picker";
import * as divider from "../_components/divider";
import * as input from "../_components/input";
import * as phoneInput from "../_components/phone-input";
import * as radio from "../_components/radio";
import * as searchField from "../_components/search-field";
import * as select from "../_components/select";
import * as spinner from "../_components/spinner";
import * as switchDoc from "../_components/switch";
import * as tag from "../_components/tag";
import * as textarea from "../_components/textarea";
import * as fColour from "../_components/foundation-colour";
import * as fGradients from "../_components/foundation-gradients";
import * as fTypography from "../_components/foundation-typography";
import * as fSpacing from "../_components/foundation-spacing";
import * as fRadius from "../_components/foundation-radius";
import * as fShadow from "../_components/foundation-shadow";
import * as fIcons from "../_components/foundation-icons";
import * as fIllustration from "../_components/foundation-illustration";
import {
  AnatomyFrame,
  CanvasNav,
  DontsDosFrame,
  FooterFrame,
  HeroArt,
  HeroFrame,
  PropertiesFrame,
  ScreensFrame,
  SharedTokens,
  StateTokens,
  TokenTable,
  planFrames,
  tableTokenNames,
  type DocSpec,
  type Feature,
  type LiveExamples,
  type Part,
  type PartDocs,
  type Rule,
  type PropExample,
  type Screen,
} from "../_lib/frames";
import { foundationSpec, type FoundationFrame } from "../_lib/foundation";
import { generatedDate, readMd, readSpec, type Spec, type TokenRef } from "../_lib/source";

/** What a component's module supplies: the parts of its page that are its own. */
type FigmaModule = {
  DESCRIPTION: string[];
  HERO_ALT: string;
  /** A component with no hero art yet: its live specimen, drawn on the hero's dark stage in place of the art. */
  HeroSpecimen?: () => React.ReactNode;
  /** Titles of its own for some frames ("Sizes and states" for a component with no variants). */
  FRAME_TITLES?: Record<string, string>;
  /** Tags of its own for some frames ("States" above "Sizes and states"). */
  FRAME_TAGS?: Record<string, string>;
  /** The day its pictures are drawn on (YYYY-MM-DD), for a component that reads today from the clock: the export fixes the clock to it. */
  FIGMA_TODAY?: string;
  OverviewStage: () => React.ReactNode;
  overviewParts: () => Part[];
  /** The rules for using it, written for designers (never cut from the md). */
  RULES: Rule[];
  /** Designer-facing notes for the properties shown, in place of the spec's developer text. */
  PROPERTY_NOTES?: Record<string, string>;
  /** Defaults in words where a boolean left out follows something else (an alert's open, a field's invalid). */
  PROPERTY_DEFAULTS?: Record<string, string>;
  /** The values a prop takes, where its type names them only by a type of its own (decimals: 0 or 2). */
  PROPERTY_VALUES?: Record<string, string[]>;
  /** The Properties frame lead, when the component is used through a part of another name (Radio through RadioGroup). */
  PROPERTIES_LEAD?: string;
  /** Designer-facing notes for each state's token card (components with no variants). */
  STATE_NOTES?: Record<string, string>;
  /** Tokens the component uses that the spec's shared tokens leave out. */
  EXTRA_TOKENS?: string[];
  /** Every token the module's measurement blocks show, so "Other tokens" lists only what is not in them. */
  spacingTokens?: (spec: Spec) => string[];
  /** Colours the component draws that the spec's colour table leaves out (an icon, a dot). */
  tokenExtra?: (variant: string) => { part: string; token: TokenRef }[];
  /** A part's name in the colour table for this component. */
  TOKEN_PART_TITLES?: Record<string, string>;
  /** Tokens a state uses that its spec description does not name. */
  STATE_EXTRA_TOKENS?: Record<string, string[]>;
  /** The part a token colours, where its kind alone would mislabel it (text-on-primary is a radio's dot). */
  STATE_TOKEN_PARTS?: Record<string, string>;
  /** A state's name on this component where the shared one does not fit (a radio is chosen, not ticked). */
  STATE_NAMES?: Record<string, string>;
  /** Headings over the state cards (Values, then States). */
  STATE_GROUPS?: { title: string; states: string[] }[];
  /** Examples and notes for the component's other exported parts. */
  PART_DOCS?: PartDocs;
  overviewFeatures: (spec: Spec) => Feature[];
  MatrixFrame?: (p: { spec: DocSpec; theme?: "dark" }) => React.ReactNode;
  PROPERTY_ORDER: string[];
  propertyExamples: (spec: Spec) => Record<string, PropExample[]>;
  SpacingFrame?: (p: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) => React.ReactNode;
  /** A variant as it stands in its token card (components with variants). */
  tokenSample?: (variant: string) => React.ReactNode;
  /** A state as it stands in its token card (components with no variants). */
  stateSample?: (state: string) => React.ReactNode;
  /** The states that get a token card (default: every state the spec lists). */
  TOKEN_STATES?: string[];
  liveExamples: () => LiveExamples;
  screens?: () => Screen[];
};

/* The components that have a Figma page; each module draws the parts that are its own. */
const MODULES: Record<string, FigmaModule> = { button, "button-group": buttonGroup, input, checkbox, badge, alert, radio, select, switch: switchDoc, textarea, "amount-input": amountInput, "phone-input": phoneInput, "search-field": searchField, combobox, "date-picker": datePicker, tag, spinner, divider };

/* The foundations that have a Figma page; each module draws every frame but the footer. */
type FoundationModule = { NAME: string; PAGE: string; FRAMES: FoundationFrame[]; Doc: (p: { spec: DocSpec }) => React.ReactNode };
const FOUNDATIONS: Record<string, FoundationModule> = { colour: fColour, gradients: fGradients, typography: fTypography, spacing: fSpacing, radius: fRadius, shadow: fShadow, icons: fIcons, illustration: fIllustration };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...Object.keys(MODULES), ...Object.keys(FOUNDATIONS)].map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (id in FOUNDATIONS) return { title: { absolute: `${FOUNDATIONS[id].NAME}, RSSB` }, robots: { index: false, follow: false } };
  const spec = readSpec(id);
  // Short on purpose: Figma appends the page title to every extracted frame's layer name.
  return { title: { absolute: spec ? `${spec.title ?? spec.name}, RSSB` : "RSSB" }, robots: { index: false, follow: false } };
}

export default async function FigmaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id in FOUNDATIONS) {
    const f = FOUNDATIONS[id];
    const spec = foundationSpec(id, f.NAME, f.PAGE, f.FRAMES);
    return (
      <div id="main" data-figma-doc={id}>
        <CanvasNav spec={spec} />
        <f.Doc spec={spec} />
        <FooterFrame spec={spec} date={generatedDate()} kind="Foundation" />
      </div>
    );
  }
  const read = readSpec(id);
  if (!read || !(id in MODULES)) notFound();
  const m = MODULES[id];
  const md = readMd(id);
  const groupTitle = COMPONENT_GROUP_TITLES[read.group] ?? read.group;

  const screens = m.screens?.() ?? [];
  const shownProps = m.PROPERTY_ORDER.filter((n) => read.props.some((p) => p.name === n));
  const skip = [
    ...(m.MatrixFrame ? [] : ["matrix", "matrix-dark"]),
    ...(shownProps.length || read.props.length ? [] : ["properties"]),
    ...(m.SpacingFrame ? [] : ["spacing-tokens"]),
    ...(md.bad.length + md.good.length ? [] : ["donts-dos"]),
    ...(screens.length ? [] : ["rssb-screens"]),
  ];
  /* The page names the component as designers know it: the spec title ("Radio", "Button group"), not its code name (RadioGroup). */
  const spec: DocSpec = { ...read, name: read.title ?? read.name, frames: planFrames({ skip, titles: m.FRAME_TITLES, tags: m.FRAME_TAGS }) };

  const tokenTable = spec.variants.length ? (
    m.tokenSample ? <TokenTable spec={spec} sample={m.tokenSample} extra={m.tokenExtra} partTitles={m.TOKEN_PART_TITLES} /> : null
  ) : m.stateSample ? (
    <StateTokens spec={spec} sample={m.stateSample} states={m.TOKEN_STATES} notes={m.STATE_NOTES ?? {}} extra={m.STATE_EXTRA_TOKENS} groups={m.STATE_GROUPS} partNames={m.STATE_TOKEN_PARTS} titles={m.STATE_NAMES} />
  ) : null;
  /* "Other tokens" lists only what the tables and measurements above do not already show. */
  const shownTokens = tableTokenNames(spec, [
    ...spec.variants.flatMap((v) => (m.tokenExtra?.(v.name) ?? []).map((x) => x.token.token ?? "")),
    ...Object.values(m.STATE_EXTRA_TOKENS ?? {}).flat(),
    ...(m.spacingTokens?.(spec) ?? []),
  ]);
  const otherTokens = [...spec.sharedTokens.map((t) => t.token ?? ""), ...(m.EXTRA_TOKENS ?? [])].filter((t) => t && !shownTokens.includes(t));

  return (
    <div id="main" data-figma-doc={id} data-figma-today={m.FIGMA_TODAY}>
      <CanvasNav spec={spec} />
      <HeroFrame spec={spec} groupTitle={groupTitle} description={m.DESCRIPTION} art={<HeroArt id={id} alt={m.HERO_ALT} live={m.HeroSpecimen ? <m.HeroSpecimen /> : undefined} />} glance={m.overviewFeatures(spec)} />
      <AnatomyFrame spec={spec} rules={m.RULES} stage={<m.OverviewStage />} parts={m.overviewParts()} />
      {m.MatrixFrame ? (
        <>
          <m.MatrixFrame spec={spec} />
          <m.MatrixFrame spec={spec} theme="dark" />
        </>
      ) : null}
      {skip.includes("properties") ? null : <PropertiesFrame spec={spec} examples={m.propertyExamples(spec)} order={m.PROPERTY_ORDER} notes={m.PROPERTY_NOTES} defaults={m.PROPERTY_DEFAULTS} values={m.PROPERTY_VALUES} parts={m.PART_DOCS} lead={m.PROPERTIES_LEAD} />}
      {m.SpacingFrame ? <m.SpacingFrame spec={spec} tokenTable={tokenTable} sharedTokens={otherTokens.length ? <SharedTokens spec={spec} extra={m.EXTRA_TOKENS} exclude={shownTokens} /> : null} /> : null}
      {skip.includes("donts-dos") ? null : <DontsDosFrame spec={spec} md={md} live={m.liveExamples()} />}
      {screens.length ? <ScreensFrame spec={spec} screens={screens} /> : null}
      <FooterFrame spec={spec} date={generatedDate()} />
    </div>
  );
}
