/**
 * Input's own parts of its Figma documentation page: the anatomy stage, the matrix (every size,
 * every slot option, every state), a live example per property value, the redlines, the live
 * Don't / Do examples (keyed by the titles in specs/input.md) and the RSSB screens. Everything is
 * the real registry Input. Hover and focus are drawn with the tokens the spec names for them
 * (figma.css, data-figma-force), the focus ring as a real border.
 */
import type * as React from "react";
import { DateOfBirth } from "@/app/components/input/_examples/in-a-group";
import { RegisterOnAPhone } from "@/app/components/input/_examples/mobile-form";
import { MemberId as MemberIdReadOnly } from "@/app/components/input/_examples/read-only";
import { ContributionsToolbar } from "@/app/components/input/_examples/toolbar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { FieldTextProvider, type ControlSize, type FieldText } from "@/registry/ui/field";
import { Input, type InputProps } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import {
  Block,
  Callout,
  MatrixFrameShell,
  Redline,
  SIZE_TITLES,
  STATE_TITLES,
  SizeCards,
  SpacingFrameShell,
  StateMatrix,
  languagesFeature,
  rows,
  sizeTokenRows,
  type DocSpec,
  type LiveExamples,
  type Feature,
  type MatrixCell,
  type Part,
  type PropExample,
  type Rule,
  type Screen,
  type SizeLike,
} from "../_lib/frames";
import { MEMBER, EMPLOYER } from "../_lib/samples";
import { EmployerShell, MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { liveDonts } from "./input-donts";

/* Sizes and states come from the spec, in its order (one order on the whole page). */
type State = "default" | "hover" | "focus" | "error" | "disabled" | "read-only";
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
const heightOf = (z: Record<string, unknown>) => `${parseInt(String((z.height as { value: string }).value), 10)}px`;
/* The type values in a designer's words. */
const TYPE_WORDS: Record<string, string> = { text: "text", email: "email", tel: "phone number", password: "password", url: "web address" };

/* The slot options, each with the words it has in RSSB screens. */
const OPTIONS = ["plain", "icon", "leading", "trailing", "password"] as const;
type Option = (typeof OPTIONS)[number];
const OPTION: Record<Option, { title: string; props: Partial<InputProps> & { label: string }; hint: string; value: string; wrong: string; error: string }> = {
  plain: { title: "Text", props: { label: "Member ID", inputMode: "numeric" }, hint: "8 digits, on your card", value: "40021734", wrong: "4002173", error: "Enter all 8 digits" },
  icon: { title: "Leading icon", props: { label: "Phone number", type: "tel", leadingIcon: "call" }, hint: "Mobile or landline", value: "0788 123 456", wrong: "0788 12", error: "Enter a full phone number" },
  leading: { title: "Leading text", props: { label: "Amount in RWF", leadingText: "RWF", inputMode: "numeric" }, hint: "At least 1,000", value: "45,000", wrong: "450", error: "Enter at least 1,000" },
  trailing: { title: "Trailing text", props: { label: "Contribution rate in %", trailingText: "%", inputMode: "decimal" }, hint: "Of the gross salary", value: "6", wrong: "60", error: "Enter a rate up to 20" },
  password: { title: "Password", props: { label: "Password", type: "password", autoComplete: "current-password" }, hint: "At least 8 characters", value: "Kigali2026", wrong: "Kigali", error: "Use at least 8 characters" },
};

/* A disabled field says why in its hint (rule 12). */
const DISABLED_HINT = "Not needed for this claim";

/** An Input in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StateInput({ size = "md", state, option, className = "w-full" }: { size?: ControlSize; state: State; option: Option; className?: string }) {
  const o = OPTION[option];
  const field = (
    <Input
      {...o.props}
      size={size}
      required
      name={`figma-${option}`}
      hint={state === "error" ? undefined : state === "disabled" ? DISABLED_HINT : o.hint}
      error={state === "error" ? o.error : undefined}
      defaultValue={state === "default" ? undefined : state === "error" ? o.wrong : o.value}
      disabled={state === "disabled"}
      readOnly={state === "read-only"}
      tabIndex={-1}
      className={className}
    />
  );
  return state === "hover" || state === "focus" ? (
    <div data-figma-force={state} className={`flex ${className}`}>
      {field}
    </div>
  ) : (
    field
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A labelled box for one line of text: a member ID, a phone number, an amount, a password. The label sits above the box and the hint or the error under it.",
  "Three sizes match the buttons beside it. A leading icon, a leading or trailing text such as RWF, and the password's Show action are built in; every state, from hover to read-only, is drawn from tokens.",
];

export const HERO_ALT = "An abstract text field with a typing cursor";

export function overviewFeatures(spec: Spec): Feature[] {
  const type = spec.props.find((p) => p.name === "type");
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${heightOf(s)}`).join(", ")}: the button heights` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: spec.states.map((s) => STATE_TITLES[s.name] ?? s.name).join(", ") },
    { icon: "category", value: String(type?.values?.length ?? 0), title: "kinds of text", detail: `${(type?.values ?? []).map((t) => TYPE_WORDS[t] ?? t).join(", ")}. Amounts and IDs are text with a number keyboard.` },
    languagesFeature("Labels, hints and the Show action are translated and wrap; nothing has a fixed width."),
  ];
}

/* ---------- 02 anatomy ---------- */

const FIELD_W = "w-[calc(var(--rssb-space-64)_*_6)]";

export function OverviewStage() {
  return (
    <div className="flex flex-col gap-40">
      {/* Label, box with its leading icon, value and trailing text; the parts inside the box are
          marked from below: padding 12, icon 20, gap 8, value ... trailing text, padding 12. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="flex h-icon-20 items-center">
            <Callout n={1} side="left" />
          </span>
          <span className="h-4" />
          <span className="flex h-40 items-center">
            <Callout n={2} side="left" />
          </span>
        </div>
        <div className={`flex flex-col gap-8 ${FIELD_W}`}>
          <Input label="Monthly salary in RWF" required leadingIcon="money" trailingText="RWF" inputMode="numeric" defaultValue="450,000" tabIndex={-1} />
          <div className="flex items-start">
            <span className="w-12" />
            <span className="flex w-icon-20 justify-center">
              <Callout n={3} side="bottom" />
            </span>
            <span className="w-8" />
            <span className="flex w-40 justify-center">
              <Callout n={4} side="bottom" />
            </span>
            <span className="flex-1" />
            <span className="flex w-32 justify-center">
              <Callout n={5} side="bottom" />
            </span>
            <span className="w-12" />
          </div>
        </div>
      </div>
      {/* The hint under the box, and the error in its place. */}
      {[
        { n: 6, node: <Input label="Member ID" hint="8 digits, on your RSSB membership card" required inputMode="numeric" defaultValue="40021734" tabIndex={-1} /> },
        { n: 7, node: <Input label="National ID number" error="Enter all 16 digits of your national ID" required inputMode="numeric" defaultValue="11985801234" tabIndex={-1} /> },
      ].map(({ n, node }) => (
        <div key={n} className="flex items-end gap-16">
          <span className="flex h-icon-20 items-center">
            <Callout n={n} side="left" />
          </span>
          <div className={FIELD_W}>{node}</div>
        </div>
      ))}
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Label", description: "The question, a noun phrase in sentence case, always visible. An optional field ends with (Optional); a required one has no mark." },
    { name: "Box", description: "White, a soft 1px grey edge, 8px corners and a light shadow; 36px, 40px or 48px tall. The edge turns indigo on hover and focus." },
    { name: "Leading icon", description: "Optional and decorative: 16px at small, 20px at medium and large, 12px from the edge and 8px from the value." },
    { name: "Value", description: "What people type: 14px text at small, 16px at medium and large. A phone number is never reformatted as people type." },
    { name: "Trailing text", description: "Optional fixed text such as RWF or %, in a muted grey. Screen readers skip it, so the label says the unit too." },
    { name: "Hint", description: "One sentence under the box: the format, or where to find the answer. Better than a placeholder." },
    { name: "Error message", description: "In place of the hint: what went wrong and how to fix it, with the error icon. The edge turns red." },
  ];
}

export const RULES: Rule[] = [
  { title: "Always a visible label", text: "A short noun phrase above the box, in sentence case and with no colon, such as Member ID. Never a placeholder or a floating label instead." },
  { title: "Label, box, then hint", text: "The hint sits under the box and gives the format or where to find the answer. While there is an error, the error takes the hint's place and the box turns red." },
  { title: "Mark only optional fields", text: "An optional field's label ends with (Optional); a required field has no mark, never an asterisk. Read-only fields and the fields inside a group show no mark either, and filters in a toolbar may hide it. Ask only what the service needs." },
  { title: "Errors say how to fix it", text: "In the words of the label, such as Enter all 16 digits of your national ID. Never Invalid input or This field is required, and keep what the person typed." },
  { title: "Check on submit", text: "Check every field when the form is sent, then take people to the first field in error, or to the error summary on a form of more than three fields. A field is checked on its own only after someone leaves it with a value; the submit button is never disabled." },
  { title: "Numbers are text", text: "IDs and amounts are text fields with a number keyboard, never a number field, which drops leading zeros and changes on scroll." },
  { title: "Phone numbers in any format", text: "No fixed country code and no reformatting. The hint says how to enter a number from outside Rwanda." },
  { title: "Units in the label", text: "Screen readers skip leading and trailing text such as RWF, so the label says the unit too: Contribution amount in RWF." },
  { title: "Passwords have Show built in", text: "A password field has its own Show and Hide action. No extra icon or button goes inside a box." },
  { title: "Size by context", text: "Medium for forms, pages and dialogs; large for forms on a phone; small only in dense desktop tables and toolbars. A field and the button beside it share one size." },
  { title: "Group one question's fields", text: "Fields that answer one question, such as a date of birth, sit in a group with one legend, one hint and one error; the parts that are right stay neutral." },
  { title: "Read-only is not disabled", text: "A read-only field can be focused and is sent, but not changed. A disabled field does not apply yet, says why in its hint, and is skipped." },
  { title: "Never restyle", text: "Only the field's width and placement may change, never its colours, height, padding, corners or font." },
  { title: "Translated words", text: "Labels, hints and errors are translated, and so are (Optional), Error, Show and Hide. Never fix the width of text." },
  { title: "Fill in what the browser knows", text: "Name, email, phone, password and date of birth fields let the browser offer what the person saved before." },
];

/* Left out, invalid follows the error of the group the field is in. */
export const PROPERTY_DEFAULTS: Record<string, string> = { invalid: "the group's error state" };

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "The question above the box, a noun phrase in sentence case. Always visible; it carries the unit of a leading or trailing text.",
  hint: "One sentence under the box: the format, or where to find the answer.",
  error: "What went wrong and how to fix it, in place of the hint. The box turns red.",
  size: "Small, medium or large, the heights of the buttons beside it.",
  type: "The kind of text: plain text, email, phone number, password (with Show built in) or web address. Never a number field.",
  required: "No mark on the label when required; without it the label ends with (Optional).",
  hideNecessity: "Hides (Optional) on a filter in a toolbar, where every field is optional.",
  invalid: "The red error look without a message of its own, for a field in a group whose error names it.",
  disabled: "Greyed out, cannot be focused and is not sent. Say why in the hint.",
  readOnly: "Shown with no fill: people can focus it and it is sent, but they cannot change it.",
  leadingIcon: "A decorative RSSB icon at the start of the box.",
  leadingText: "Fixed text before the value, such as a currency. Screen readers skip it, so the label says it too.",
  trailingText: "Fixed text after the value, such as RWF or %. Screen readers skip it, so the label says it too.",
  inputMode: "The keyboard a phone shows: numbers for IDs and amounts.",
  placeholder: "An example only, never the label or an instruction; it disappears as people type, so the hint carries the format.",
};

/* What changes in each state, for the token cards (the spec's state descriptions are written for developers). */
/* The error card also shows the message colour and, as the error stays on focus, the focus ring. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = { error: ["text-error", "border-focus"] };

export const STATE_NOTES: Record<string, string> = {
  default: "White fill, a soft grey edge with a light shadow, the value in the main text colour and any placeholder in a muted grey.",
  hover: "The edge turns indigo; nothing else changes.",
  focus: "The edge turns indigo and the focus ring appears around the box, from the keyboard or a click. With an error the edge stays red.",
  error: "A red edge at rest, on hover and on focus, and the message with the error icon in place of the hint. The value is kept.",
  disabled: "A light grey fill, a pale edge, no shadow and faded text. The label keeps its colour.",
  "read-only": "No fill, a grey edge and the value in the main text colour. No hover change; it still takes focus.",
};

/* ---------- 03 and 04 matrix ---------- */

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<ControlSize, string> = {
  sm: "For dense desktop tables and toolbars used with a pointer, beside small buttons. Never on touch screens: its 14px text makes iPhones zoom in.",
  md: "The default: forms, pages and dialogs, beside medium buttons.",
  lg: "Forms on a phone, beside large buttons.",
};

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

/* Every row is as tall as a field with its label and its hint or error (the lg one: 20 + 4 + 48 + 4 + 20). */
const CELL = "flex h-[calc(var(--rssb-space-48)_*_2_+_var(--rssb-space-16))] items-center";

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ section, row, group }) => <StateInput size={section as ControlSize} state={row as State} option={group as Option} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      wide
      lead="Every size with each kind of content, in every state. Hover and focus are drawn as they look; a read-only field takes focus but has no hover."
    >
      {spec.sizes.map((s) => (
        <StateMatrix
          key={s.name}
          section={{ key: s.name, title: `${SIZE_TITLES[s.name]}, ${heightOf(s)}`, intent: SIZE_USE[s.name as ControlSize] }}
          rows={statesOf(spec).map((st) => ({ key: st, title: STATE_TITLES[st] ?? st }))}
          groups={OPTIONS.map((o) => ({ key: o, title: OPTION[o].title, columns: [{ key: "x" }] }))}
          cell={cell}
          cellClass={CELL}
          fill
        />
      ))}
    </MatrixFrameShell>
  );
}

/* ---------- 05 properties ---------- */

export const PROPERTY_ORDER = ["label", "hint", "error", "size", "type", "required", "hideNecessity", "invalid", "disabled", "readOnly", "leadingIcon", "leadingText", "trailingText", "inputMode", "placeholder"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_4)]";
const field = (props: InputProps) => <Input required tabIndex={-1} className={PROP_W} {...props} />;

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [
      { caption: '"Member ID"', node: field({ label: "Member ID", inputMode: "numeric" }) },
      { caption: "with its unit", node: field({ label: "Contribution amount in RWF", inputMode: "numeric", trailingText: "RWF" }) },
    ],
    hint: [
      { caption: "none", node: field({ label: "Full name" }) },
      { caption: '"8 digits, on your card"', node: field({ label: "Member ID", hint: "8 digits, on your card", inputMode: "numeric" }) },
    ],
    error: [
      { caption: "none", node: field({ label: "Member ID", hint: "8 digits, on your card", defaultValue: "40021734" }) },
      { caption: "a message", node: field({ label: "Member ID", error: "Enter all 8 digits", defaultValue: "4002173" }) },
    ],
    size: spec.sizes.map((z) => z.name as ControlSize).map((s) => ({ caption: s, node: field({ label: "Member ID", size: s, defaultValue: "40021734" }) })),
    type: [
      { caption: '"text"', node: field({ label: "Company name", defaultValue: "Inyange Industries Ltd" }) },
      { caption: '"email"', node: field({ label: "Email address", type: "email", defaultValue: MEMBER.email }) },
      { caption: '"tel"', node: field({ label: "Phone number", type: "tel", defaultValue: "0788 123 456" }) },
      { caption: '"password"', node: field({ label: "Password", type: "password", defaultValue: "Kigali2026" }) },
      { caption: '"url"', node: field({ label: "Company website", type: "url", defaultValue: "https://inyange.rw", required: false }) },
    ],
    required: [
      { caption: "false: (Optional)", node: field({ label: "Email address", type: "email", required: false }) },
      { caption: "true: no mark", node: field({ label: "Email address", type: "email" }) },
    ],
    hideNecessity: [
      { caption: "false", node: field({ label: "Member ID", required: false }) },
      { caption: "true: a toolbar filter", node: field({ label: "Member ID", required: false, hideNecessity: true }) },
    ],
    invalid: [
      { caption: "false", node: field({ label: "Year", defaultValue: "2027" }) },
      { caption: "true: no message of its own", node: field({ label: "Year", defaultValue: "2027", invalid: true }) },
    ],
    disabled: [
      { caption: "false", node: field({ label: "Mobile money number", type: "tel", defaultValue: "0788 123 456" }) },
      { caption: "true", node: field({ label: "Mobile money number", type: "tel", defaultValue: "0788 123 456", disabled: true }) },
    ],
    readOnly: [
      { caption: "false", node: field({ label: "Employer", defaultValue: "Bank of Kigali" }) },
      { caption: "true", node: field({ label: "Employer", defaultValue: "Bank of Kigali", readOnly: true }) },
    ],
    leadingIcon: [
      { caption: "none", node: field({ label: "Phone number", type: "tel" }) },
      { caption: '"call"', node: field({ label: "Phone number", type: "tel", leadingIcon: "call" }) },
    ],
    leadingText: [
      { caption: "none", node: field({ label: "Gross salary in RWF", inputMode: "numeric" }) },
      { caption: '"RWF"', node: field({ label: "Gross salary in RWF", inputMode: "numeric", leadingText: "RWF" }) },
    ],
    trailingText: [
      { caption: "none", node: field({ label: "Contribution rate in %", inputMode: "decimal" }) },
      { caption: '"%"', node: field({ label: "Contribution rate in %", inputMode: "decimal", trailingText: "%" }) },
    ],
    inputMode: [
      { caption: '"numeric": IDs and amounts', node: field({ label: "Member ID", inputMode: "numeric", defaultValue: "40021734" }) },
    ],
    placeholder: [
      { caption: "none: the hint carries the format", node: field({ label: "Date of payment", hint: "For example, 15 12 2026" }) },
      { caption: '"0788 123 456": an example only', node: field({ label: "Phone number", type: "tel", placeholder: "0788 123 456" }) },
    ],
  };
}

/* ---------- 06 spacing and tokens ---------- */

const ICON: Record<ControlSize, { label: string; className: string }> = { sm: { label: "16px", className: "w-16" }, md: { label: "20px", className: "w-icon-20" }, lg: { label: "20px", className: "w-icon-20" } };
const H: Record<ControlSize, string> = { sm: "h-control-sm-height", md: "h-control-md-height", lg: "h-control-lg-height" };
const v = (t: string) => tokenValue(t) ?? "";

function InputRedline({ size }: { size: SizeLike }) {
  const s = size.name as ControlSize;
  const height = heightOf(size);
  return (
    <Redline
      height={height}
      heightClass={H[s]}
      bracketClassName="mt-24"
      rail="bottom"
      segments={[{ label: "12px", className: "w-12" }, ICON[s], { label: "8px", className: "w-8" }, { label: s === "sm" ? "14px/20px" : "16px/24px", className: "flex-1" }, { label: "12px", className: "w-12" }]}
    >
      <Input size={s} label="Member ID" required leadingIcon="personalcard" inputMode="numeric" defaultValue="40021734" tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_4)]" />
    </Redline>
  );
}

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  const rows = (z: SizeLike): [string, string, string][] => {
    const s = z.name as ControlSize;
    return [
      ...sizeTokenRows(z),
      ["Padding x", v("space-12"), "space-12"],
      ["Icon", ICON[s].label, `icon-${parseInt(ICON[s].label, 10)}`],
      ["Icon to value", v("space-8"), "space-8"],
      ["Value", s === "sm" ? "14px/20px regular" : "16px/24px regular", s === "sm" ? "caption-regular" : "content-regular"],
      ["Radius", v("radius-md"), "radius-md"],
      ["Label to box", v("space-4"), "space-4"],
      ["Box to hint", v("space-4"), "space-4"],
    ];
  };
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part and state. Change a token, never a single field."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, icon and value per size. Padding is measured from the outer edge, border included; the label and the hint are the same at every size.">
        <SizeCards sizes={spec.sizes} stage={(z) => <InputRedline size={z} />} rows={rows} use={(z) => SIZE_USE[z.name as ControlSize]} />
      </Block>
    </SpacingFrameShell>
  );
}

export function stateSample(state: string) {
  return <StateInput state={state as State} option="plain" />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/input.md) ---------- */

const col = "flex w-full flex-col gap-24";

/* The Do's are the md's examples with its own words, drawn with the errors its text describes. */
function ContactDetails() {
  return (
    <div className={col}>
      <div className="flex gap-24">
        <Input label="Phone number" hint="For a number outside Rwanda, start with + and the country code" required type="tel" autoComplete="tel" defaultValue="0788 12" error="Enter a phone number, like 0788 123 456 or +250 788 123 456" className="min-w-0 flex-1" />
        <Input label="Email address" hint="We send your statements here" type="email" autoComplete="email" defaultValue="mukamana.example.rw" error="Enter an email address with an @, like name@example.com" className="min-w-0 flex-1" />
      </div>
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Save details
        </Button>
      </div>
    </div>
  );
}

function SignIn() {
  return (
    <div className={col}>
      <Input label="Member ID" required inputMode="numeric" autoComplete="username" defaultValue="40021734" />
      <Input label="Password" required type="password" autoComplete="current-password" defaultValue="Kigali2026" />
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Sign in
        </Button>
      </div>
    </div>
  );
}

function StatementFilter() {
  return (
    <div className="flex w-full items-end gap-8">
      <Input size="sm" label="Employer TIN" hideNecessity name="tin" inputMode="numeric" className="min-w-0 flex-1" />
      <Button size="sm" variant="outline" tabIndex={-1}>
        Filter
      </Button>
    </div>
  );
}

const FR: Partial<FieldText> = { optional: "(Facultatif)", errorPrefix: "Erreur :", show: "Afficher", hide: "Masquer", showPassword: "Afficher le mot de passe", hidePassword: "Masquer le mot de passe", passwordShown: "Votre mot de passe est affiché", passwordHidden: "Votre mot de passe est masqué" };

function FrenchSignIn() {
  return (
    <FieldTextProvider text={FR}>
      <div lang="fr" className={col}>
        <Input label="Numéro de membre" required name="memberId" inputMode="numeric" />
        <Input label="Mot de passe" required type="password" name="password" autoComplete="current-password" />
      </div>
    </FieldTextProvider>
  );
}

/* The md's table of messages, every row: the field and the message to write. */
const MESSAGES: { label: string; error: string; props?: Partial<InputProps> }[] = [
  { label: "Member ID", error: "Enter your member ID" },
  { label: "Member ID", error: "Enter your member ID as it appears on your card: 8 digits" },
  { label: "National ID number", error: "Enter all 16 digits of your national ID" },
  { label: "Phone number", error: "Enter a phone number, like 0788 123 456 or +250 788 123 456", props: { type: "tel" } },
  { label: "Amount in RWF", error: "Enter an amount of at least 1,000 RWF", props: { trailingText: "RWF" } },
  { label: "Amount in RWF", error: "Enter the amount in numbers, like 25,000", props: { trailingText: "RWF" } },
  { label: "Employer TIN", error: "Enter the employer's TIN as it appears on the certificate: 9 digits" },
  { label: "Email address", error: "Enter an email address with an @, like name@example.com", props: { type: "email" } },
];

function ErrorMessageList() {
  return (
    <div className="flex w-full flex-col gap-24">
      {rows(MESSAGES, 2).map((line) => (
        <div key={line[0].error} className="flex gap-24">
          {line.map((m) => (
            <Input key={m.error} label={m.label} required error={m.error} {...m.props} className="min-w-0 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

function FindMember() {
  return (
    <div className="flex w-full items-start gap-8">
      <Input label="Member ID" hint="8 digits, on your RSSB membership card" required inputMode="numeric" spellCheck={false} defaultValue="4002173" error="Enter your member ID as it appears on your card: 8 digits" className="min-w-0 flex-1" />
      <span className="mt-24 flex">
        <Button type="submit" tabIndex={-1}>
          Find member
        </Button>
      </span>
    </div>
  );
}

/* Designer-facing text where the md's is written for developers (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "A field and a button in one toolbar row": "Same size on both, aligned on the bottom edge so the boxes line up, with no hint in the row. Every filter in a toolbar is optional, so (Optional) is hidden on them.",
  "National ID number, pasted with spaces": "No length limit: people paste \"1 1985 8 0123456 7 89\", so the check counts digits and the field keeps what they typed. The same shape fits a bank account number or an employer TIN.",
  "An optional email, checked only when filled": "(Optional) shows because the field is not required. An empty value is never an error; a value is checked when someone leaves the field.",
  "A form on a phone": "Forms on a phone use the large size on every control, the button too, and the button may take the full width.",
  "Contact details with errors": "Each message comes from the form's checks; on submit, focus moves to the first field in error.",
};
const FIX_TEXT: Record<string, string> = {
  "A hand-made field with the placeholder as its label": "The RSSB field draws the label, box, height and states. A placeholder disappears as people type, so the hint carries the format.",
  "Props from another library": "Use the RSSB field's own hint, error, required and size settings, and an error that says how to fix it.",
  "A number input for an amount": "A text field with a number keyboard, and the unit in the label.",
  "A fixed country code and a button inside the box": "Any format, with a hint for numbers from abroad. No extra icon or button goes inside a box.",
  "An asterisk and a generic error": "No symbol: a required field has no mark, and screen readers are told it is required. The message says what to do.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: liveDonts(),
    fix: {
      "A hand-made field with the placeholder as its label": <Input label="Member ID" hint="8 digits, on your RSSB membership card" required inputMode="numeric" spellCheck={false} className="w-full" />,
      "Props from another library": <Input label="National ID number" hint="The 16 digits on your national ID" error="Enter all 16 digits of your national ID" required size="lg" inputMode="numeric" className="w-full" />,
      "A number input for an amount": <Input label="Contribution amount in RWF" required inputMode="numeric" trailingText="RWF" className="w-full" />,
      "A fixed country code and a button inside the box": <Input label="Phone number" hint="For a number outside Rwanda, start with + and the country code" required type="tel" name="phone" autoComplete="tel" className="w-full" />,
      "An asterisk and a generic error": <Input label="Email address" required type="email" autoComplete="email" error="Enter an email address with an @, like name@example.com" className="w-full" />,
    },
    good: {
      "Contact details with errors": <ContactDetails />,
      "Contribution amount in RWF": <Input label="Contribution amount in RWF" hint="At least 1,000 RWF" required name="amount" inputMode="numeric" trailingText="RWF" defaultValue="25,000" className="w-full" />,
      "Sign in": <SignIn />,
      "Validate on submit, then as people fix": <FindMember />,
      "A field and a button in one toolbar row": <StatementFilter />,
      "Date of birth as one group": <DateOfBirth />,
      "A value people can read but not change": <MemberIdReadOnly />,
      "Translated words": <FrenchSignIn />,
      "National ID number, pasted with spaces": (
        <Input label="National ID number" hint="The 16 digits on the front of your national ID" required name="nationalId" inputMode="numeric" autoComplete="off" spellCheck={false} defaultValue="1 1985 8 0123456 7 89" className="w-full" />
      ),
      "An optional email, checked only when filled": <Input label="Email for your statements" hint="We send your contribution statements here" type="email" name="statementEmail" autoComplete="email" className="w-full" />,
      "A form on a phone": <RegisterOnAPhone />,
      "Error messages for common RSSB fields": <ErrorMessageList />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

const PAYMENTS = [
  { id: "1", member: "Mukamana Claudine", memberId: "40021734", amount: "186,400", status: "Paid" },
  { id: "2", member: "Niyonzima Jean Bosco", memberId: "40038812", amount: "412,300", status: "Paid" },
  { id: "3", member: "Uwimana Aline", memberId: "40051290", amount: "94,000", status: "Overdue" },
];

export function screens(): Screen[] {
  return [
    {
      title: "Member: contact details",
      note: "Two medium fields side by side, each with its error under it in place of the hint; what the member typed stays in the box.",
      node: (
        <MemberShell id="figma-input-contact" current="card">
          <PageHeader titleAs="h2" title="Contact details" description="We use these to send your statements and payment receipts." />
          <Card>
            <ContactDetails />
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Employer: register an employee",
      note: "Required fields carry no mark, the optional one ends with (Optional); the salary takes its unit as trailing text.",
      node: (
        <EmployerShell id="figma-input-register" current="employees">
          <PageHeader titleAs="h2" title="Register an employee" description={`Add someone who started working for ${EMPLOYER.name}.`} />
          <Card>
            <CardHeader>
              <CardTitle as="h3">Employee</CardTitle>
            </CardHeader>
            <div className="flex flex-col gap-24">
              <div className="flex gap-24">
                <Input label="National ID number" hint="The 16 digits on their national ID" required inputMode="numeric" defaultValue="1198580123456789" className="min-w-0 flex-1" />
                <Input label="Phone number" type="tel" className="min-w-0 flex-1" />
              </div>
              <div className="flex gap-24">
                <Input label="Gross monthly salary in RWF" required inputMode="numeric" trailingText="RWF" defaultValue="450,000" className="min-w-0 flex-1" />
                <Input label="Start date" hint="For example, 1 12 2026" required className="min-w-0 flex-1" />
              </div>
            </div>
          </Card>
        </EmployerShell>
      ),
    },
    {
      title: "Employer: filter contributions",
      note: "A dense desktop toolbar: small fields beside a small button, no (Optional) on filters, above the table they filter.",
      node: (
        <EmployerShell id="figma-input-filter" current="contributions" heightClass={SHELL_HEIGHTS[10]}>
          <PageHeader titleAs="h2" title="Contributions" description="November 2026, every employee." />
          <Card>
            <ContributionsToolbar />
            <Table density="compact">
              <TableCaption>Contributions for November 2026</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Member ID</TableHead>
                  <TableHead align="end">Amount (RWF)</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PAYMENTS.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell primary>{p.member}</TableCell>
                    <TableCell className="tabular-nums">{p.memberId}</TableCell>
                    <TableCell align="end" className="tabular-nums">
                      {p.amount}
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.status === "Paid" ? "success" : "error"} showDot>
                        {p.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </EmployerShell>
      ),
    },
  ];
}
