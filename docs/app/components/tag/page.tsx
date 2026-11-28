import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { RemovableTags } from "./_examples/removable";
import { StatusFilterChips } from "./_examples/selectable";
import { SelectedAndNot } from "./_examples/selected";
import { MediumTags } from "./_examples/size-md";
import { SmallTags } from "./_examples/size-sm";
import { TagsWithIcons } from "./_examples/leading-icon";
import { DisabledTags } from "./_examples/disabled";
import { FocusAfterRemove } from "./_examples/focus";
import { TagsInThreeLanguages } from "./_examples/translated";
import { TagOrBadge } from "./_examples/tag-or-badge";
import { ClaimsStatusFilter } from "./_examples/claims-filter";
import { BranchDistricts } from "./_examples/district-select";
import { EmployeeListFilters } from "./_examples/employees-filters";
import { StatementYears } from "./_examples/statement-years";
import { NotificationTopics } from "./_examples/notification-topics";
import { CoveredDependants } from "./_examples/dependants-cover";
import { ActiveFilters } from "./_examples/hero";

export const metadata: Metadata = { title: "Tag" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "tag", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

function example(id: string, title: string, file: string, node: ReactNode, notes: string[], opts: { width?: ExampleWidthName; a11y?: string } = {}): ComponentExample {
  return {
    id,
    title,
    notes,
    ...(opts.a11y ? { a11y: opts.a11y } : {}),
    code: source(file),
    render: (
      <ExampleWidth id={id} width={opts.width ?? "fit"}>
        {node}
      </ExampleWidth>
    ),
  };
}

/* TagGroup: its props come from the spec's "parts" (generated from breadcrumbs.tsx). */
type PartProp = { name: string; type: string; default: unknown; required: boolean; description: string };
type Part = { name: string; description: string; props: PartProp[] };
function OtherParts() {
  const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "tag.spec.json"), "utf8")) as { parts: Part[] };
  return (
    <>
      {spec.parts.map((part) => (
        <div key={part.name}>
          <P>
            <Code>{part.name}</Code>, the named, wrapping list that holds the tags (role=&quot;group&quot;, gap 8) and keeps focus in place when one is removed. Other attributes go to its <Code>&lt;div&gt;</Code>.
          </P>
          <PropsTable
            caption={`${part.name} props`}
            rows={part.props.map((p) => ({
              prop: p.name,
              type: p.type.split(" | "),
              ...(p.default === null || p.default === undefined ? {} : { default: typeof p.default === "string" ? `"${p.default}"` : String(p.default) }),
              required: p.required,
              description: p.description,
            }))}
          />
        </div>
      ))}
    </>
  );
}

const usageCode = `"use client";

import { Tag, TagGroup } from "@/components/ui/tag";

export function ActiveFilters({ filters, onRemove }: { filters: string[]; onRemove: (f: string) => void }) {
  return (
    <TagGroup label="Active filters">
      {filters.map((f) => (
        <Tag key={f} onRemove={() => onRemove(f)}>
          {f}
        </Tag>
      ))}
    </TagGroup>
  );
}`;

export default function TagPage() {
  const examples: ComponentExample[] = [
    example("removable", "Removable", "removable", <RemovableTags />, ["onRemove adds an \u00d7 button at the end: a value someone chose that they can take back. The tag itself is not interactive; its \u00d7 is a button named \"Remove <label>\"."], { width: "fit", a11y: "Enter, Space, Delete or Backspace on the \u00d7 removes the tag. Focus moves to the next tag's \u00d7, so you can remove several in a row." }),
    example("selectable", "Selectable", "selectable", <StatusFilterChips />, ["selected and onSelectedChange make the tag a toggle: a filter chip that turns on and off. On, it fills bg-primary-subtle with a border-selected edge and shows a tick in place of the leading icon."], { width: "fit", a11y: "A toggle button with aria-pressed: Tab to it, Space or Enter toggles. The tick and the fill both show the on state." }),
    example("selected", "Selected", "selected", <SelectedAndNot />, ["The on state beside the off state. defaultSelected starts a tag on without managing state."], { width: "fit" }),
    example("size-md", "Medium", "size-md", <MediumTags />, ["The default: 36 tall, the height of sm Buttons and Selects, so a filter bar lines up. 12 at the sides, label 14/20, icons 16. Its \u00d7 button is 24 and its target 40."], { width: "fit" }),
    example("size-sm", "Small", "size-sm", <SmallTags />, ["28 tall, 8 at the sides: dense table toolbars and summaries on desktop. The \u00d7 button is 20 and its target 28. Use md where people tap."], { width: "fit" }),
    example("leading-icon", "With an icon", "leading-icon", <TagsWithIcons />, ["leadingIcon adds an RSSB icon at 16 before the label, linear, in the label colour: what kind of filter it is. Give every tag in a group an icon, or none."], { width: "fit" }),
    example("disabled", "Disabled", "disabled", <DisabledTags />, ["A faded tag whose \u00d7 or toggle does nothing, for example while a report runs. Say why nearby; prefer removing a tag that cannot change."], { width: "fit", a11y: "Disabled tags and \u00d7 buttons are skipped by Tab." }),
    example("focus", "Focus after removing", "focus", <FocusAfterRemove />, ["Remove a tag with the keyboard: focus lands on the \u00d7 of the tag that took its place, else the one before, else the group, which reads its name. The count below is announced."], { width: "fit", a11y: "TagGroup handles this for you when each Tag removes itself from your list in onRemove." }),
    example("translated", "Kinyarwanda and French", "translated", <TagsInThreeLanguages />, ["Labels can be twice as long in French. A tag hugs its label and wraps it inside a narrow column; it never truncates. Translate removeLabel with the label."], { width: "fit", a11y: "Set lang on the TagGroup when its labels are in another language than the page." }),
    example("tag-or-badge", "Tag or Badge", "tag-or-badge", <TagOrBadge />, ["A Tag is something you act on: remove it or turn it on. A Badge only states a status. The same word \"Overdue\" is a Tag in the filter bar and a Badge on the row."], { width: "fit" }),
    example("claims-filter", "Claims status filter", "claims-filter", <ClaimsStatusFilter />, ["Filter chips above the claims list: each status turns on or off, several at once, and the result line says what shows."], { width: "fit" }),
    example("district-select", "Districts a branch serves", "district-select", <BranchDistricts />, ["A Select adds one district at a time; the chosen ones show as removable tags under it."], { width: "field" }),
    example("employees-filters", "Employer: active filters", "employees-filters", <EmployeeListFilters />, ["Above the employees table, the filters set in the filter panel show as sm tags with a Clear all link-style Button."], { width: "fit" }),
    example("statement-years", "Statement year", "statement-years", <StatementYears />, ["One year at a time: choosing one turns the others off. For a single choice from many options, a Select is often better."], { width: "fit" }),
    example("notification-topics", "Notification topics", "notification-topics", <NotificationTopics />, ["In settings, chips choose the topics a member gets text messages about. With more than about eight options use a Checkbox group."], { width: "fit" }),
    example("dependants-cover", "Dependants on a claim", "dependants-cover", <CoveredDependants />, ["The dependants a claim covers, each removable, with the user icon. removeLabel names the person without the relationship."], { width: "fit" }),
  ];

  return (
    <ComponentDocPage
      id="tag"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <ActiveFilters />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/active-filters.tsx",
        code: usageCode,
        intro: (
          <>
            A <Code>Tag</Code> is a chip a person acts on: a value they can remove (<Code>onRemove</Code>) or a filter they turn on and off (
            <Code>selected</Code>, <Code>onSelectedChange</Code>). Put tags in a <Code>TagGroup</Code> that names the set.
          </>
        ),
        guidance: [
          "A tag is removable or selectable, never both. A read-only status or category is a Badge.",
          "Always put tags in a TagGroup with a label (\"Active filters\"): it names the set and keeps focus in place when one is removed.",
          "Labels are one to four words, sentence case, from the translation files. For a filter, name it and its value (\"Status: Overdue\") when the value alone is unclear.",
          "Use md (36, the default) in filter bars beside sm Buttons and Selects and wherever people tap; sm (28) only in dense desktop toolbars.",
          "Offer \"Clear all\" as a ghost or link Button after two or more removable filters.",
          "Use filter chips for a handful of options seen at a glance; more than about eight options is a Checkbox group or a Select.",
          "Never truncate a tag or set its width: it hugs its label and the group wraps.",
        ],
      }}
      examples={examples}
      api={<OtherParts />}
    />
  );
}
