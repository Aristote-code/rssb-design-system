/**
 * A component's sheet for Figma: every variant of its Figma component sets, each in an element named
 * "Property=Value, …" (its accessible name). Sent to Figma with html_to_figma, then turned into component
 * sets by figma-make-components.js. Not in the nav, search, llms or sitemap; not indexed.
 */
import type * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import * as alert from "../../_components/alert";
import * as amountInput from "../../_components/amount-input";
import * as badge from "../../_components/badge";
import * as button from "../../_components/button";
import * as buttonGroup from "../../_components/button-group";
import * as checkbox from "../../_components/checkbox";
import * as combobox from "../../_components/combobox";
import * as datePicker from "../../_components/date-picker";
import * as divider from "../../_components/divider";
import * as input from "../../_components/input";
import * as radio from "../../_components/radio";
import * as phoneInput from "../../_components/phone-input";
import * as searchField from "../../_components/search-field";
import * as select from "../../_components/select";
import * as spinner from "../../_components/spinner";
import * as switchKit from "../../_components/switch";
import * as tag from "../../_components/tag";
import * as textarea from "../../_components/textarea";
import { readSpec, type Spec } from "../../_lib/source";

/* The components that have a sheet. */
const KITS: Record<string, (p: { spec: Spec }) => React.ReactNode> = { alert: alert.Kit, "amount-input": amountInput.Kit, badge: badge.Kit, button: button.Kit, "button-group": buttonGroup.Kit, checkbox: checkbox.Kit, combobox: combobox.Kit, "date-picker": datePicker.Kit, input: input.Kit, "phone-input": phoneInput.Kit, radio: radio.Kit, "search-field": searchField.Kit, select: select.Kit, switch: switchKit.Kit, textarea: textarea.Kit, tag: tag.Kit, spinner: spinner.Kit, divider: divider.Kit };

/* The day a kit is drawn on, for a component that reads today from the clock (the export fixes the clock to it). */
const TODAY: Record<string, string | undefined> = { "date-picker": datePicker.FIGMA_TODAY };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(KITS).map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const spec = readSpec(id);
  return { title: { absolute: spec ? `${spec.title ?? spec.name} kit, RSSB` : "RSSB" }, robots: { index: false, follow: false } };
}

export default async function FigmaKitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const spec = readSpec(id);
  if (!spec || !(id in KITS)) notFound();
  const Kit = KITS[id];
  return (
    <div id="main" data-figma-doc={id} data-figma-today={TODAY[id]} className="flex flex-col items-start gap-64 bg-muted p-64">
      <Kit spec={spec} />
    </div>
  );
}
