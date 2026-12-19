// Fills figma-make-components.js for one component: its Figma page and the data the script binds with,
// all read from the repo (specs/<id>.spec.json, figma/sync/*.js as written by docs/scripts/figma-sync-tokens.mjs,
// figma-pages.json). Writes figma/components/<id>.js (git-ignored): paste it as use_figma's `code`.
//
// Usage (from the repo root): node .claude/orchestration/2026-11-25-rssb-docs/figma-make-components-data.mjs button
// A component with an entry in CONFIG below (input, …) takes the paired path: its kit draws each set on the light
// and the dark theme, and the script binds every colour by that pair. Everything else takes the Button path.
//
// The component's kit (/figma/<id>/kit) must name every variant "Prop=Value, …" on its own element, with these
// axes: Hierarchy (spec variants, sentence case, "On-brand" kept whole), Size (spec sizes: Small, Medium, Large),
// State (spec states: Default, Hover, Focus, Pressed, Disabled, Loading).
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(here, "../../..");
const id = process.argv[2];
if (!id) throw new Error("usage: figma-make-components-data.mjs <component id>");
const spec = JSON.parse(readFileSync(path.join(ROOT, "specs", `${id}.spec.json`), "utf8"));
const pages = JSON.parse(readFileSync(path.join(here, "figma-pages.json"), "utf8")).pages;

/* Names in DS TEST: what the token sync created (variables, text, effect and paint styles), by token. */
const SYNC = path.join(ROOT, "figma", "sync");
const sync = {};
for (const f of readdirSync(SYNC).filter((f) => f.endsWith(".js"))) sync[f] = JSON.parse(/^const E = (.*);$/m.exec(readFileSync(path.join(SYNC, f), "utf8"))[1]);
const entries = (part) => Object.entries(sync).filter(([f]) => f.includes(part)).flatMap(([, e]) => e);
const variables = Object.fromEntries(entries("variables").map((e) => [e.t, e.n]));
const textStyles = Object.fromEntries(entries("text-styles").map((e) => [e.t, e.n]));
const effectStyles = Object.fromEntries(entries("effect-styles").map((e) => [e.t, e.n]));
const paintStyles = Object.fromEntries(entries("paint-styles").filter((e) => !e.n.endsWith("/ Dark")).map((e) => [e.t, e.n]));

const SIZE_TITLES = { xs: "Extra small", sm: "Small", md: "Medium", lg: "Large", xl: "Extra large" };
/* The prototype's change between variants: the spec's motion tokens (duration-fast, ease-standard) when it names
   them, else the values the Button uses (150 ms, the standard curve). */
const shared = (t) => (spec.sharedTokens || []).find((x) => x.token === t)?.value ?? "";
const bez = /cubic-bezier\(([^)]*)\)/.exec(shared("ease-standard"));
const [x1, y1, x2, y2] = bez ? bez[1].split(",").map(Number) : [0.4, 0, 0.2, 1];
const motion = { duration: (parseFloat(shared("duration-fast")) || 150) / 1000, easing: { type: "CUSTOM_CUBIC_BEZIER", easingFunctionCubicBezier: { x1, y1, x2, y2 } } };
// A state's name in Figma: the module's own name when it has one (STATE_NAMES, "Over the limit"), else sentence case.
const moduleStateNames = (() => { try { const m = /export const STATE_NAMES[^=]*= (\{[^;]*\});/.exec(readFileSync(path.join(ROOT, "docs", "app", "figma", "_components", `${id}.tsx`), "utf8")); return m ? Function(`return ${m[1]}`)() : {}; } catch { return {}; } })();
const title = (s) => moduleStateNames[s] ?? ({ "focus-visible": "Focus" })[s] ?? s.charAt(0).toUpperCase() + s.slice(1);
const sentence = (name) => (name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, " ")).replace(/^On brand/, "On-brand");
/* Each axis's default value, from the spec: the script puts it first, so the set's top-left (default) variant is the
   component as it is used without props (the size prop's default, the variant prop's default, the Default state).
   A config may add its own axes' defaults (c.defaults). */
const propDefault = (n) => (spec.props || []).find((x) => x.name === n)?.default;
const DEFAULTS = Object.fromEntries(Object.entries({
  Size: propDefault("size") && SIZE_TITLES[propDefault("size")],
  Hierarchy: propDefault("variant") && sentence(propDefault("variant")),
  State: (spec.states || []).some((x) => x.name === "default") && title("default"),
}).filter(([, v]) => v));

/* ---------- paired kits (DATA.kind "paired"): each component's set config ----------
   The words come from the module's KIT_WORDS (docs/app/figma/_components/<id>.tsx), so the names and the kit never
   drift; axes, sizes and states from the spec. Each config returns { sets, parts, proto, width }. */
const kitWords = () => {
  const src = readFileSync(path.join(ROOT, "docs", "app", "figma", "_components", `${id}.tsx`), "utf8");
  const m = /export const KIT_WORDS = (\{[^;]*\});/.exec(src);
  if (!m) throw new Error(`${id}.tsx has no KIT_WORDS`);
  return Function(`return ${m[1]}`)();
};
const ICON_PAGE = "68:11", ICON_SECTION = "375:2"; // F7's "Icon / <name>" components
const CONFIG = {
  input: (w) => {
    const fieldProps = (label, value, hint, error, success, extra = []) => [
      { type: "TEXT", name: "Label", part: "Label", value: label },
      { type: "TEXT", name: "Value", part: "Value", value },
      { type: "TEXT", name: "Hint", part: "Hint", value: hint },
      { type: "TEXT", name: "Error", part: "Error message", value: error },
      { type: "TEXT", name: "Success", part: "Success message", value: success },
      { type: "BOOLEAN", name: "Show hint", part: "Hint", value: true },
      ...extra,
    ];
    const dots = "\u2022".repeat(w.passwordValue.length); // the export writes a password value as dots
    return {
      width: 320,
      parts: {
        texts: {
          [w.label]: "Label", [w.password]: "Label",
          [w.value]: "Value", [w.value.slice(0, -1)]: "Value", [dots]: "Value",
          [w.hint]: "Hint", [w.passwordHint]: "Hint",
          [w.error]: "Error message", [w.passwordError]: "Error message",
          [w.success]: "Success message", [w.passwordSuccess]: "Success message",
          [w.leadingText]: "Leading text", [w.trailingText]: "Trailing text",
          Show: "Action label",
        },
        frames: { "Show password": "Action" },
        anchor: "Value",
        box: "Box",
        iconBefore: "Leading icon",
        iconAfter: "Trailing icon",
        iconBeside: { "Error message": "Error icon", "Success message": "Success icon" },
        rows: { "Error message": "Error", "Success message": "Success" },
        byState: [{ when: { State: "Success" }, from: "Trailing icon", to: "Success mark" }],
        grow: ["Value", "Error message", "Success message"],
        single: ["Value"],
      },
      sets: [
        {
          name: "Input",
          grafts: [{ donor: "Trailing icon", part: "Trailing icon", after: "Trailing text", except: { State: ["Success"] } }],
          props: fieldProps(w.label, w.value, w.hint, w.error, w.success, [
            { type: "TEXT", name: "Leading text", part: "Leading text", value: w.leadingText },
            { type: "TEXT", name: "Trailing text", part: "Trailing text", value: w.trailingText },
            { type: "BOOLEAN", name: "Show leading icon", part: "Leading icon", value: false },
            { type: "BOOLEAN", name: "Show leading text", part: "Leading text", value: false },
            { type: "BOOLEAN", name: "Show trailing text", part: "Trailing text", value: false },
            { type: "BOOLEAN", name: "Show trailing icon", part: "Trailing icon", value: false },
            { type: "INSTANCE_SWAP", name: "Leading icon", part: "Leading icon", icon: "personalcard" },
            { type: "INSTANCE_SWAP", name: "Trailing icon", part: "Trailing icon", icon: "hospital" },
          ]),
        },
        { name: "Input / Password", props: fieldProps(w.password, dots, w.passwordHint, w.passwordError, w.passwordSuccess) },
      ],
      proto: [
        { from: { State: "Default" }, to: { State: "Hover" }, trigger: "ON_HOVER" },
        { from: { State: "Hover" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
      ],
    };
  },
  textarea: (w) => {
    const count = (s) => `${s.length}/${w.limit}`;
    return {
      width: 320,
      parts: {
        texts: {
          [w.label]: "Label", [w.value]: "Value", [w.errorValue]: "Value", [w.long]: "Value",
          [w.hint]: "Hint", [w.error]: "Error message",
          [count(w.value)]: "Count", [count(w.errorValue)]: "Count", [count(w.long)]: "Count",
        },
        anchor: "Value",
        box: "Box",
        minBox: true,
        iconBeside: { "Error message": "Error icon" },
        rows: { "Error message": "Error", Count: "Footer" },
        grow: ["Value", "Hint", "Error message"],
      },
      sets: [
        {
          name: "Textarea",
          props: [
            { type: "TEXT", name: "Label", part: "Label", value: w.label },
            // Over the limit keeps its own long answer and count, so the variant never reads "53/80" in red.
            { type: "TEXT", name: "Value", part: "Value", value: w.value, except: { State: ["Over the limit"] } },
            { type: "TEXT", name: "Hint", part: "Hint", value: w.hint },
            { type: "TEXT", name: "Error", part: "Error message", value: w.error },
            { type: "TEXT", name: "Count", part: "Count", value: count(w.value), except: { State: ["Over the limit"] } },
            { type: "BOOLEAN", name: "Show hint", part: "Hint", value: true },
            // Over the limit is the count's own state: it always shows there.
            { type: "BOOLEAN", name: "Show count", part: "Count", value: false, except: { State: ["Over the limit"] } },
          ],
        },
      ],
      proto: [
        { from: { State: "Default" }, to: { State: "Hover" }, trigger: "ON_HOVER" },
        { from: { State: "Hover" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
      ],
    };
  },
  select: (w) => ({
    width: 320,
    parts: {
      texts: { [w.label]: "Label", [w.placeholder]: "Placeholder", [w.value]: "Value", [w.hint]: "Hint", [w.error]: "Error message" },
      anchor: ["Value", "Placeholder"],
      box: "Box",
      iconBefore: "Leading icon",
      iconAfter: "Chevron",
      iconBeside: { "Error message": "Error icon" },
      rows: { "Error message": "Error" },
      grow: ["Value", "Placeholder", "Hint", "Error message"],
      single: ["Value", "Placeholder"],
      // The open list: its panel is "List", its option column stretches with the field.
      byState: [{ when: { State: "Open" }, from: "Container", to: "List" }],
      fill: ["Options"],
    },
    // The option set first: the Open variants nest its instances. Shown after the field set (DATA.order).
    order: ["Select", "Select / Option"],
    sets: [
      {
        name: "Select / Option",
        keepFill: true, // the row is the variant: its highlighted fill is part of it
        axes: { Size: ["Small", "Medium", "Large"], State: ["Default", "Highlighted", "Disabled"] },
        width: 312,
        description: "One option of the Select list (and the list of Combobox and Phone input): short text that wraps, a leading icon only when every option has one, the tick on the chosen option.\n\nDocumentation: /components/select",
        parts: {
          texts: { [w.option]: "Label" },
          anchor: "Label",
          box: "",
          iconBefore: "Leading icon",
          iconAfter: "Tick",
          grow: ["Label"],
          single: [],
          minRoot: "control/md-height",
        },
        props: [
          { type: "TEXT", name: "Label", part: "Label", value: w.option },
          { type: "BOOLEAN", name: "Chosen", part: "Tick", value: false },
          { type: "BOOLEAN", name: "Show leading icon", part: "Leading icon", value: false },
          { type: "INSTANCE_SWAP", name: "Leading icon", part: "Leading icon", icon: "location" },
        ],
        proto: [{ from: { State: "Default" }, to: { State: "Highlighted" }, trigger: "ON_HOVER" }],
      },
      {
        name: "Select",
        props: [
          { type: "TEXT", name: "Label", part: "Label", value: w.label },
          { type: "TEXT", name: "Placeholder", part: "Placeholder", value: w.placeholder },
          { type: "TEXT", name: "Value", part: "Value", value: w.value },
          { type: "TEXT", name: "Hint", part: "Hint", value: w.hint },
          { type: "TEXT", name: "Error", part: "Error message", value: w.error },
          { type: "BOOLEAN", name: "Show hint", part: "Hint", value: true },
          { type: "BOOLEAN", name: "Show leading icon", part: "Leading icon", value: false },
          { type: "INSTANCE_SWAP", name: "Leading icon", part: "Leading icon", icon: "location" },
        ],
      },
    ],
    // A press opens the list; choosing an option closes it with the box still focused; hover shows the edge.
    proto: [
      { from: { State: "Default" }, to: { State: "Open" }, trigger: "ON_CLICK" },
      { from: { State: "Filled" }, to: { State: "Hover" }, trigger: "ON_HOVER" },
      { from: { State: "Hover" }, to: { State: "Open" }, trigger: "ON_CLICK" },
      { from: { State: "Open" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
    ],
  }),
  // Value (Empty, Ticked, Mixed) is an axis of its own, so the spec's checked and indeterminate leave the State axis.
  checkbox: (w) => {
    const words = { texts: { [w.label]: "Label", [w.description]: "Description" }, anchor: "Label", box: "Box", boxShape: true, gridRows: true, iconIn: { Box: "Tick" }, fillIn: { Box: "Bar" } };
    // A press toggles the value and keeps the state; the pointer's enter and leave show and drop the hover edge
    // (enter and leave, not "while hovering", so a toggle made while hovering stays when the pointer leaves).
    const toggles = ["Default", "Hover", "Focus", "Error"].flatMap((st) => [[w.values[0], w.values[1]], [w.values[1], w.values[0]], [w.values[2], w.values[1]]].map(([a, b]) => ({ from: { State: st, Value: a }, to: { Value: b }, trigger: "ON_CLICK" })));
    const proto = [{ from: { State: "Default" }, to: { State: "Hover" }, trigger: "MOUSE_ENTER" }, { from: { State: "Hover" }, to: { State: "Default" }, trigger: "MOUSE_LEAVE" }, ...toggles];
    return {
      axes: { Value: w.values },
      defaults: { Value: w.values[0] }, // unticked, the spec's defaultChecked false
      dropStates: ["checked", "indeterminate"],
      parts: { ...words, grow: ["Label", "Description"] },
      order: ["Checkbox", "Checkbox / Without label"],
      proto,
      sets: [
        {
          name: "Checkbox",
          width: 320,
          parts: { minRoot: "control/md-height", centre: true, rename: { Label: "Row" } },
          props: [
            { type: "TEXT", name: "Label", part: "Label", value: w.label },
            { type: "TEXT", name: "Description", part: "Description", value: w.description },
            { type: "BOOLEAN", name: "Show description", part: "Description", value: false },
          ],
        },
        {
          name: "Checkbox / Without label",
          unpad: true, // the kit draws it in a 2px spacer, so the import keeps its named wrapper
          parts: { rename: { Label: "Target" } },
          description: "A checkbox with no visible label: a row checkbox in a table, the 40 by 40 target with the box in its centre. Its name for screen readers (\"Select Uwase Aline\") is in the code, not on the canvas.\n\nDocumentation: /components/checkbox",
          props: [],
        },
      ],
    };
  },
  // One option: Value (Empty, Chosen) is its own axis, so the spec's checked leaves State. The kit draws each option
  // in its own group, so the variant drops the group (ungroup) and keeps the group's message under the option.
  radio: (w) => {
    const [empty, chosen] = w.values;
    // A press chooses (there is no un-choosing a radio) and keeps the state; enter and leave show and drop the hover edge.
    const picks = ["Default", "Hover", "Focus", "Error"].map((st) => ({ from: { State: st, Value: empty }, to: { Value: chosen }, trigger: "ON_CLICK" }));
    return {
      axes: { Value: w.values },
      defaults: { Value: empty }, // nothing chosen until a person chooses
      dropStates: ["checked"],
      width: 320,
      parts: {
        texts: { [w.label]: "Label", [w.description]: "Description", [w.error]: "Error message" },
        anchor: "Label",
        box: "Circle",
        boxShape: true,
        gridRows: true,
        ringHolder: true,
        markOver: { Circle: ["Dot", "Control"] },
        iconBeside: { "Error message": "Error icon" },
        rows: { "Error message": "Error" },
        rename: { Label: "Row" },
        ungroup: true,
        // The option row holds the 40 minimum (min-h-control-md-height) and centres in it; the group's message sits
        // 8 under it in the Error variants, so the minimum cannot be the variant's own (batch 3: it was, and the
        // inner-minimum clear made Small Error rows 36 tall).
        minWrap: { part: "Row", name: "Option", min: "control/md-height" },
        grow: ["Label", "Description", "Error message"],
      },
      order: ["Radio"],
      proto: [{ from: { State: "Default" }, to: { State: "Hover" }, trigger: "MOUSE_ENTER" }, { from: { State: "Hover" }, to: { State: "Default" }, trigger: "MOUSE_LEAVE" }, ...picks],
      sets: [
        {
          name: "Radio",
          description: `${spec.summary}\n\nOne option. Stack them under the question; the Error variants carry the group's message under the option: keep "Show error" on the last option only.\n\nDocumentation: /components/radio`,
          props: [
            { type: "TEXT", name: "Label", part: "Label", value: w.label },
            { type: "TEXT", name: "Description", part: "Description", value: w.description },
            { type: "TEXT", name: "Error", part: "Error message", value: w.error },
            { type: "BOOLEAN", name: "Show description", part: "Description", value: false },
            { type: "BOOLEAN", name: "Show error", part: "Error", value: true },
          ],
        },
      ],
    };
  },
  // Read-only: no State axis (the spec's "default" and "solid" are the Appearance axis). The kit's named holder
  // becomes the badge (adopt) and hugs its word. Each variant has its own icon (no swap: there is no free icon) and the
  // dot from the donor column; a badge shows one or the other (Show icon, Show dot). Neutral has no icon.
  badge: (w) => ({
    axes: { Variant: spec.variants.map((x) => sentence(x.name)), Appearance: w.appearances },
    axisOrder: ["Variant", "Size", "Appearance"],
    defaults: { Variant: sentence(propDefault("variant")), Appearance: sentence(propDefault("appearance")) },
    dropStates: ["default", "solid"],
    parts: {
      texts: { [w.label]: "Label" },
      adopt: true,
      hug: true,
      anchor: "Label",
      iconBefore: "Icon",
      rename: { Text: "Dot" },
      partIn: { Dot: "Mark" },
    },
    sets: [
      {
        name: "Badge",
        keepFill: true,
        description: `${spec.summary}\n\nSoft (the default) for every status in lists and tables; Solid for the one badge on a screen that must be seen first, never down a column. Show the dot in a list or a table, the icon on a record page: one or the other, never both. Neutral has no icon.\n\nDocumentation: /components/badge`,
        grafts: [{ donor: "Dot", part: "Dot", after: "Icon", except: { Variant: ["Neutral"] } }],
        props: [
          { type: "TEXT", name: "Label", part: "Label", value: w.label },
          { type: "BOOLEAN", name: "Show icon", part: "Icon", value: false, except: { Variant: ["Neutral"] } },
          { type: "BOOLEAN", name: "Show dot", part: "Dot", value: false },
        ],
      },
    ],
    proto: [],
  }),
  // Variant and Layout from the spec; no State axis (default, live and dismissed look the same or are gone). The kit
  // draws every part: title, message, both actions and the dismiss button; the booleans hide what a variant leaves
  // out. The actions are instances of Button (Link inline; Outline and Secondary in a banner), their labels editable
  // from the alert; the status icon comes with the variant (no swap, by spec), and the dismiss button stays as drawn
  // (Button / Icon only has no icon to swap to the close icon).
  alert: (w) => ({
    axes: { Variant: spec.variants.map((x) => sentence(x.name)), Layout: (spec.props.find((x) => x.name === "layout")?.values ?? []).map(sentence) },
    axisOrder: ["Variant", "Layout"],
    defaults: { Variant: sentence(propDefault("variant")), Layout: sentence(propDefault("layout")) },
    dropStates: spec.states.map((x) => x.name),
    nestSets: { Button: "282:21" },
    parts: {
      texts: { [w.title]: "Title", [w.message]: "Message" },
      adopt: true,
      unmargin: true,
      splitRuns: "Text",
      grow: ["Message"],
      iconRoot: "Status icon",
      rows: { "Nest=Button": "Actions" },
      // Renamed before the import's margin steps run: the dismiss button's negative-margin holder is not an input box's.
      rename: { "Button - Dismiss:margin": "Dismiss", "Button - Dismiss": "Dismiss button" },
      fillCol: ["Actions"],
      exposeNested: true,
    },
    sets: [
      {
        name: "Alert",
        keepFill: true,
        description: `${spec.summary}\n\nInline (the default) directly above or beside the content it is about; Banner across the top of the page or work area, for the whole service or account. Say what happened and what to do; the title is optional. At most two actions: link buttons inline, outline and secondary in a banner. Dismiss only news that can safely be put away.\n\nDocumentation: /components/alert`,
        props: [
          { type: "TEXT", name: "Title", part: "Title", value: w.title },
          { type: "TEXT", name: "Message", part: "Message", value: w.message },
          { type: "BOOLEAN", name: "Show title", part: "Title", value: true },
          { type: "BOOLEAN", name: "Show actions", part: "Actions", value: false },
          { type: "BOOLEAN", name: "Show second action", part: "Second action", value: false },
          { type: "BOOLEAN", name: "Show dismiss", part: "Dismiss", value: false },
        ],
      },
    ],
    proto: [],
  }),
  // Size and State from the spec, like Input. Every variant draws the label, the hint (the error in its place in Error)
  // and the submit button beside the box; the set hides the label, the hint and the button by default (a hidden label,
  // a rare hint, a live search). The button becomes an instance of Button (Primary at the field's size, Disabled with
  // the field), exposed so its label and look are set from the search; Clear is the field's own part. The row is wide
  // enough for the box's 192 minimum beside the large button.
  "search-field": (w) => {
    const submit = (state) => `Nest=Button, Hierarchy=Primary, State=${state}, Name=Submit button`;
    return {
      width: 384,
      nestSets: { Button: "282:21" },
      parts: {
        texts: { [w.label]: "Label", [w.placeholder]: "Placeholder", [w.value]: "Value", [w.errorValue]: "Value", [w.hint]: "Hint", [w.error]: "Error message" },
        frames: { "Clear search": "Clear" },
        anchor: ["Value", "Placeholder"],
        box: "Box",
        iconBefore: "Magnifier",
        iconAfter: "Clear",
        iconBeside: { "Error message": "Error icon" },
        rows: { "Error message": "Error", "Nest=Button": "Row" },
        rename: { Button: submit("Default") },
        byState: [{ when: { State: "Disabled" }, from: submit("Default"), to: submit("Disabled") }],
        fill: ["Box"],
        grow: ["Value", "Placeholder", "Hint", "Error message"],
        single: ["Value", "Placeholder"],
        exposeNested: true,
      },
      sets: [
        {
          name: "Search field",
          description: `${spec.summary}\n\nMedium (the default) on pages and panels, Small in desktop table toolbars, Large on phones and for a page's main search. The label is hidden unless the page needs it shown (Show label); the placeholder says what can be typed. Show submit button for a search that runs on submit: the button takes the field's size, Primary unless the view already has a primary button. Clear shows once there is a value. An error only for a rule the search needs, never for no results.\n\nDocumentation: /components/search-field`,
          props: [
            { type: "TEXT", name: "Label", part: "Label", value: w.label },
            { type: "TEXT", name: "Placeholder", part: "Placeholder", value: w.placeholder },
            // Error keeps its own short value ("Mu"), so the variant never pairs the rule with a value that meets it.
            { type: "TEXT", name: "Value", part: "Value", value: w.value, except: { State: ["Error"] } },
            { type: "TEXT", name: "Hint", part: "Hint", value: w.hint },
            { type: "TEXT", name: "Error", part: "Error message", value: w.error },
            { type: "BOOLEAN", name: "Show label", part: "Label", value: false },
            { type: "BOOLEAN", name: "Show hint", part: "Hint", value: false },
            { type: "BOOLEAN", name: "Show submit button", part: "Submit button", value: false },
          ],
        },
      ],
      // Hover shows the edge while the pointer is over a filled box; a press focuses it.
      proto: [
        { from: { State: "Filled" }, to: { State: "Hover" }, trigger: "ON_HOVER" },
        { from: { State: "Hover" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
      ],
    };
  },
  // A field like Input: the currency at the start of the box (muted), the amount at its end, the hint or the error
  // under it. The amount is a text property in every state but Error, which keeps its own amount under the minimum so
  // the message never sits under an amount that meets it. Success is a prop, not a state of the spec: not drawn.
  "amount-input": (w) => ({
    width: 320,
    parts: {
      texts: { [w.label]: "Label", [w.shown]: "Value", [w.errorShown]: "Value", [w.hint]: "Hint", [w.error]: "Error message", [w.currency]: "Currency" },
      anchor: "Value",
      box: "Box",
      iconBeside: { "Error message": "Error icon" },
      rows: { "Error message": "Error" },
      grow: ["Value", "Hint", "Error message"],
      single: ["Value"],
    },
    sets: [
      {
        name: "Amount input",
        description: `${spec.summary}\n\nMedium (the default) in forms, Small only in dense desktop toolbars, Large on phones. Say the currency in the label too ("Contribution amount in RWF"): screen readers do not read the one in the box. RWF is whole; a foreign currency takes two decimal places. The hint says where the amount comes from; the error takes its place.\n\nDocumentation: /components/amount-input`,
        props: [
          { type: "TEXT", name: "Label", part: "Label", value: w.label },
          { type: "TEXT", name: "Amount", part: "Value", value: w.shown, except: { State: ["Error"] } },
          { type: "TEXT", name: "Currency", part: "Currency", value: w.currency },
          { type: "TEXT", name: "Hint", part: "Hint", value: w.hint },
          { type: "TEXT", name: "Error", part: "Error message", value: w.error },
          { type: "BOOLEAN", name: "Show hint", part: "Hint", value: true },
        ],
      },
    ],
    // Hover shows the edge while the pointer is over the box; a press focuses it.
    proto: [
      { from: { State: "Default" }, to: { State: "Hover" }, trigger: "ON_HOVER" },
      { from: { State: "Hover" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
    ],
  }),
  // Two sets, Size x State from the spec: one value, and several (each a Tag in the box). Open shows the list under the
  // box with an instance of Select / Option (488:12, the same row) in each row's place; Loading and Empty show the
  // list's one message row. A hint that says why the box is disabled stays that variant's own words.
  combobox: (w) => {
    const field = (label, hint, error) => [
      { type: "TEXT", name: "Label", part: "Label", value: label },
      { type: "TEXT", name: "Placeholder", part: "Placeholder", value: w.placeholder },
      { type: "TEXT", name: "Hint", part: "Hint", value: hint, except: { State: ["Disabled"] } },
      { type: "TEXT", name: "Error", part: "Error message", value: error },
      { type: "TEXT", name: "Message", part: "Message", value: w.empty },
    ];
    const toggles = [
      { type: "BOOLEAN", name: "Show hint", part: "Hint", value: true },
      { type: "BOOLEAN", name: "Show leading icon", part: "Leading icon", value: false },
      { type: "INSTANCE_SWAP", name: "Leading icon", part: "Leading icon", icon: "location" },
    ];
    // The list's panel holds the option column ("Options", its aria-label), the panel is "List"; the one row Loading and
    // Empty show (the spinner with Searching, or the message) is "Row".
    const rows = { "Error message": "Error", "Nest=Select / Option": "Options", Options: "List", Status: "Row", Message: "Row" };
    const how = "Medium (the default) in forms, Small only in dense desktop toolbars, Large on phones. A press or typing opens the list under the box; typing narrows it. The placeholder says \"Search\" and what; the hint says what can be typed; the error takes its place. A list people scan and know is a Select.";
    return {
      width: 320,
      nestSets: { "Select / Option": "488:12" },
      parts: {
        texts: { [w.label]: "Label", [w.multipleLabel]: "Label", [w.placeholder]: "Placeholder", [w.value]: "Value", [w.hint]: "Hint", [w.multipleHint]: "Hint", [w.disabledHint]: "Hint", [w.error]: "Error message", [w.multipleError]: "Error message", [w.searching]: "Searching", [w.empty]: "Message", [w.first]: "First value", [w.second]: "Second value" },
        anchor: ["Value", "Placeholder"],
        box: "Box",
        iconBefore: "Leading icon",
        iconAfter: "Chevron",
        iconBeside: { "Error message": "Error icon", Searching: "Spinner" },
        rows,
        grow: ["Value", "Placeholder", "Hint", "Error message", "Message"],
        single: ["Value", "Placeholder"],
        fill: ["Options"],
      },
      sets: [
        {
          name: "Combobox",
          description: `${spec.summary}\n\n${how}\n\nDocumentation: /components/combobox`,
          props: [...field(w.label, w.hint, w.error), { type: "TEXT", name: "Value", part: "Value", value: w.value }, ...toggles],
        },
        {
          name: "Combobox / Multiple",
          width: 384,
          // The tags, then the text input, in a box that wraps to a new row when they do not fit (the box's least height
          // is the size's; a row of sm tags fits it), the input taking the rest of its row, at least 30% of the box. The
          // tag group ("Selected", its aria-label) gives its tags to the box, so a long tag moves to the next row on its own.
          parts: {
            rename: { "Text Input": "Input" },
            frames: { [`Remove ${w.first}`]: "Remove", [`Remove ${w.second}`]: "Remove" },
            anchor: ["Placeholder", "Input"],
            rows: { ...rows, "First value": "First tag", "Second value": "Second tag" },
            fill: ["Options", "Input"],
            growBox: { gap: "space/4", fill: ["Input"], minShare: 0.3, unwrap: ["Selected"] },
          },
          description: `ComboboxMultiple: several values, each a removable Tag in the box; the box grows a row at a time. The list stays open after a choice; chosen rows end in the tick.\n\n${how}\n\nDocumentation: /components/combobox`,
          props: [...field(w.multipleLabel, w.multipleHint, w.multipleError), { type: "TEXT", name: "First value", part: "First value", value: w.first }, { type: "TEXT", name: "Second value", part: "Second value", value: w.second }, { type: "BOOLEAN", name: "Show second value", part: "Second tag", value: true }, ...toggles],
        },
      ],
      // A press opens the list; choosing an option closes it with the box still focused; hover shows the edge.
      proto: [
        { from: { State: "Default" }, to: { State: "Open" }, trigger: "ON_CLICK" },
        { from: { State: "Filled" }, to: { State: "Hover" }, trigger: "ON_HOVER" },
        { from: { State: "Hover" }, to: { State: "Open" }, trigger: "ON_CLICK" },
        { from: { State: "Open" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
      ],
    };
  },
  // Three sets. Two item sets, Size x Position x State: an item with a label and its leading icon, and an icon alone
  // (square). Position (First, Middle, Last) is the item's place in the bar: only its outer corners are rounded, as the
  // registry's first-child and last-child rules. The item is the box (its height, and an icon alone's width, bound to
  // the size's button token) and keeps its own fill. The group set, Size x Content (the spec has no variants: the
  // module's three kinds of content, all items alike), holds five instances of an item set, sharing their edges; the
  // three middle ones show and hide with its booleans, three items by default (the docs' claim actions).
  "button-group": (w) => {
    const sizes = (spec.sizes || []).map((z) => SIZE_TITLES[z.name]), states = spec.states.map((s) => title(s.name));
    const itemAxes = { Size: sizes, Position: w.positions, State: states };
    // Hover shows on the pointer and goes when it leaves; a press turns a toggle on and off (Pressed is a toggle that is on).
    const proto = [
      { from: { State: "Default" }, to: { State: "Hover" }, trigger: "MOUSE_ENTER" },
      { from: { State: "Hover" }, to: { State: "Default" }, trigger: "MOUSE_LEAVE" },
      { from: { State: "Hover" }, to: { State: "Pressed" }, trigger: "ON_CLICK" },
      { from: { State: "Pressed" }, to: { State: "Hover" }, trigger: "ON_CLICK" },
    ];
    const how = "Two to five related actions that act at once, all alike: every item a verb with an icon, a verb alone, or an icon alone. Every item has the outline button's look; Pressed is a toggle that is on. Choosing one view out of several is a Segmented control.";
    return {
      defaults: { Position: w.positions[0], Content: w.contents[0] }, // the first item; a verb alone, as an item without leadingIcon
      parts: { texts: { [w.label]: "Label" }, anchor: "Label", iconBefore: "Leading icon", iconRoot: "Icon", hug: true },
      order: ["Button group", "Button group / Item", "Button group / Icon only item"],
      sets: [
        {
          name: "Button group / Item",
          axes: itemAxes,
          keepFill: true,
          parts: { rootBox: true },
          description: `One item of a Button group: a verb, one or two words, with an optional leading icon. Position rounds its outer corners only: First, Middle, Last in the bar. Pressed is a toggle that is on.\n\nDocumentation: /components/button-group`,
          props: [
            { type: "TEXT", name: "Label", part: "Label", value: w.label },
            { type: "BOOLEAN", name: "Show leading icon", part: "Leading icon", value: true },
            { type: "INSTANCE_SWAP", name: "Leading icon", part: "Leading icon", icon: w.icon },
          ],
          proto,
        },
        {
          name: "Button group / Icon only item",
          axes: itemAxes,
          keepFill: true,
          parts: { rootBox: true, square: true },
          description: `One square item of a Button group with an icon alone: give it a name screen readers say, such as Zoom in, in the code. Position rounds its outer corners only.\n\nDocumentation: /components/button-group`,
          props: [{ type: "INSTANCE_SWAP", name: "Icon", part: "Icon", icon: w.icon }],
          proto,
        },
        {
          name: "Button group",
          axes: { Size: sizes, Content: w.contents },
          parts: { overlap: true, exposeNested: true },
          description: `${spec.summary}\n\n${how} Medium (the default) beside medium buttons and fields, Small in a table toolbar or a document viewer, Large beside large buttons. Show item 2 to 4 for three to five items; each item's words, icon and state are set on the item.\n\nDocumentation: /components/button-group`,
          props: [
            { type: "BOOLEAN", name: "Show item 2", part: "Item 2", value: true },
            { type: "BOOLEAN", name: "Show item 3", part: "Item 3", value: false },
            { type: "BOOLEAN", name: "Show item 4", part: "Item 4", value: false },
          ],
          proto: [],
        },
      ],
    };
  },
  // A field like Input with the calendar button at the end of the box; Default and Error show the placeholder. Open
  // draws the calendar panel under the field: the month header with its arrows (the panel's own layers: Button / Icon
  // only has no icon to change), the grid of weekdays and days (each word keeps its square: "stay"), and the Today
  // button, an instance of Button (Outline, Small).
  "date-picker": (w) => {
    const first = new Date(`1 ${w.month}`), mm = first.getMonth(), yyyy = first.getFullYear(); // the kit's month and year
    const texts = { [w.label]: "Label", [w.placeholder]: "Placeholder", [w.value]: "Value", [w.hint]: "Hint", [w.error]: "Error message", [w.month]: "Month" };
    for (const d of ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]) texts[d] = "Weekday";
    const frames = { "Choose date": "Calendar button", "Previous month": "Previous month", "Next month": "Next month" };
    for (let d = 1; d <= 31; d++) {
      texts[String(d)] = "Day";
      const day = new Date(yyyy, mm, d), long = `${day.toLocaleDateString("en-GB", { weekday: "long" })} ${d} ${w.month}`;
      frames[long] = "Day button";
      if (`${String(d).padStart(2, "0")}/${String(mm + 1).padStart(2, "0")}/${yyyy}` === w.value) frames[`Change date, ${long}`] = "Calendar button";
    }
    return {
      width: 320,
      nestSets: { Button: "282:21" },
      parts: {
        texts,
        frames,
        rename: { "Header Cell": "Weekday cell", "Table Cell": "Day cell" },
        anchor: ["Value", "Placeholder"],
        box: "Box",
        iconAfter: "Calendar button",
        iconIn: { "Previous month": "Arrow", "Next month": "Arrow" },
        iconBeside: { "Error message": "Error icon" },
        rows: { "Error message": "Error", Label: "Field" },
        byOrder: { "Calendar panel": ["Calendar"], Calendar: ["Month view", "Footer"], "Month view": ["Header", "Days"] },
        stay: ["Weekday", "Day"],
        keepWidth: ["Calendar panel"],
        // The month takes the room between the arrows (flex-1, centred); its header keeps its 40.
        keepHeight: ["Header"],
        grow: ["Value", "Placeholder", "Hint", "Error message", "Month"],
        single: ["Value", "Placeholder"],
      },
      sets: [
        {
          name: "Date picker",
          description: `${spec.summary}\n\nMedium (the default) in forms, Small only in dense desktop toolbars, Large on phones. People type the date as DD/MM/YYYY or press the calendar button; the hint shows the format with an example; the error takes its place. Open shows the calendar under the box, on the chosen date's month, with Today at its foot.\n\nDocumentation: /components/date-picker`,
          props: [
            { type: "TEXT", name: "Label", part: "Label", value: w.label },
            { type: "TEXT", name: "Placeholder", part: "Placeholder", value: w.placeholder },
            { type: "TEXT", name: "Date", part: "Value", value: w.value },
            { type: "TEXT", name: "Hint", part: "Hint", value: w.hint },
            { type: "TEXT", name: "Error", part: "Error message", value: w.error },
            { type: "BOOLEAN", name: "Show hint", part: "Hint", value: true },
            { type: "BOOLEAN", name: "Show today button", part: "Footer", value: true }, // the whole foot goes, as the calendar draws none without Today
          ],
        },
      ],
      // Hover shows the edge, a press focuses the box, the calendar button opens the calendar, choosing a day closes it.
      proto: [
        { from: { State: "Filled" }, to: { State: "Hover" }, trigger: "ON_HOVER" },
        { from: { State: "Hover" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
        { from: { State: "Focus" }, to: { State: "Open" }, trigger: "ON_CLICK" },
        { from: { State: "Open" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
      ],
    };
  },
  // The open list is drawn as plain layers under the field (a row's flag is artwork, not an icon an Option instance
  // could swap): the search box, then a row per country with its flag, name and code, the tick on the chosen row. The
  // country names and codes are read from the registry's own list. The list keeps its 320 (menu-max-width).
  "phone-input": (w) => {
    const reg = readFileSync(path.join(ROOT, "docs", "registry", "ui", "phone-input.tsx"), "utf8");
    const from = reg.indexOf("export const defaultPhoneCountries");
    const list = [...reg.slice(from, reg.indexOf("];", from)).matchAll(/\{ code: "(\w+)", name: "([^"]+)", dial: "(\d+)"/g)];
    const texts = { [w.label]: "Label", [w.shown]: "Value", [w.errorShown]: "Value", [w.hint]: "Hint", [w.error]: "Error message", [w.code]: "Code", [w.search]: "Search" };
    for (const [, , name, dial] of list) { texts[name] = "Country"; if (`+${dial}` !== w.code) texts[`+${dial}`] = "Dial"; }
    return {
      width: 384,
      parts: {
        texts,
        anchor: ["Value"],
        box: "Box",
        iconBeside: { "Error message": "Error icon" },
        // The open list: its panel, the search box, a row per country (rows are named by their country text).
        rows: { "Error message": "Error", "Country codes": "List", Country: "Row" },
        fill: ["Box", "Search box"],
        // A country's name and the search words take the room left in their row (flex-1 on the web).
        grow: ["Value", "Hint", "Error message", "Country", "Search"],
        single: ["Value"],
        // The same names in every state: the country part is a button when it opens the list, plain text when disabled or read-only.
        byOrder: {
          Box: ["Country", "Value"],
          Country: ["Country button"],
          "Country button": ["Flag", "Code", "Chevron"],
          List: ["Search row", "Country codes"],
          "Search row": ["Search box"],
          "Search box": ["Magnifier", "Search"],
          Row: ["Flag", "Country", "Dial", "Tick"],
          Flag: ["Artwork"],
        },
        // The flag's thin edge is part of the flag, not a focus ring.
        renameIn: { Flag: { "Focus ring": "Edge" } },
        keepWidth: ["List"],
        // The registry greys the flag when the field is disabled (grayscale).
        grey: [{ when: { State: ["Disabled"] }, part: "Artwork" }],
      },
      sets: [
        {
          name: "Phone input",
          description: `${spec.summary}\n\nMedium (the default) in forms, Small only in dense desktop toolbars, Large on phones. The country button shows the flag, the code and a chevron; Rwanda is chosen at first. The hint says what the number is for, never its format; the error takes its place. Open shows the list of countries under the box: with more than 10 a search box sits at its top.\n\nDocumentation: /components/phone-input`,
          props: [
            { type: "TEXT", name: "Label", part: "Label", value: w.label },
            // Error keeps its own short number, so the variant never pairs the length message with a number that meets it.
            { type: "TEXT", name: "Number", part: "Value", value: w.shown, except: { State: ["Error"] } },
            { type: "TEXT", name: "Hint", part: "Hint", value: w.hint },
            { type: "TEXT", name: "Error", part: "Error message", value: w.error },
            { type: "BOOLEAN", name: "Show hint", part: "Hint", value: true },
          ],
        },
      ],
      // Hover shows the edge, a press focuses the number; choosing a country in the open list returns to the number.
      proto: [
        { from: { State: "Default" }, to: { State: "Hover" }, trigger: "ON_HOVER" },
        { from: { State: "Hover" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
        { from: { State: "Open" }, to: { State: "Focus" }, trigger: "ON_CLICK" },
      ],
    };
  },
  // Value (Off, On) is its own axis, so the spec's "on" leaves State. The track is the box (its width and height
  // tokens bound), the thumb the one part in its flow, the tick in the thumb; the focus ring the kit lays over the
  // track moves into it. Two sets: the switch first (the default) and the label first, at the end of a full-width row.
  switch: (w) => {
    const [off, on] = w.values;
    // A press switches the value and keeps the state (Pressed is the press itself); enter and leave show and drop the hover look.
    const flips = ["Default", "Hover", "Focus"].flatMap((st) => [[off, on], [on, off]].map(([a, b]) => ({ from: { State: st, Value: a }, to: { Value: b }, trigger: "ON_CLICK" })));
    const props = [
      { type: "TEXT", name: "Label", part: "Label", value: w.label },
      { type: "TEXT", name: "Description", part: "Description", value: w.description },
      { type: "BOOLEAN", name: "Show description", part: "Description", value: false },
    ];
    return {
      axes: { Value: w.values },
      defaults: { Value: off }, // the spec's defaultChecked false
      dropStates: ["on"],
      width: 320,
      parts: {
        texts: { [w.label]: "Label", [w.description]: "Description" },
        anchor: "Label",
        box: "Track",
        boxShape: true,
        gridRows: true,
        wrapRow: "Row",
        untransform: true,
        ringInto: true,
        partIn: { Track: "Thumb" },
        iconIn: { Thumb: "Tick" },
        rename: { Label: "Row" },
        minRoot: "control/md-height",
        centre: true,
        grow: ["Label", "Description"],
      },
      order: ["Switch", "Switch / Label first"],
      proto: [{ from: { State: "Default" }, to: { State: "Hover" }, trigger: "MOUSE_ENTER" }, { from: { State: "Hover" }, to: { State: "Default" }, trigger: "MOUSE_LEAVE" }, ...flips],
      sets: [
        { name: "Switch", props },
        {
          name: "Switch / Label first",
          description: `${spec.summary}\n\nThe label first and the switch at the end of the row, for a list of settings: the row fills its column, so every switch in the list lines up on one edge.\n\nDocumentation: /components/switch`,
          props,
        },
      ],
    };
  },
  // Two sets from one registry component: the removable tag (label, optional leading icon, the × button) and the
  // selectable filter chip (Selected Off and On; On draws its tick before the label). Hover on a removable tag is the
  // × button's alone, so that set has no prototype; the chip takes hover on enter and leave, and a click turns it on or off.
  tag: (w) => {
    const sizes = (spec.sizes || []).map((z) => SIZE_TITLES[z.name]);
    const [off, on] = w.selected;
    const flips = ["Default", "Hover", "Focus"].flatMap((st) => [[off, on], [on, off]].map(([a, b]) => ({ from: { State: st, Selected: a }, to: { Selected: b }, trigger: "ON_CLICK" })));
    return {
      dropStates: ["selected"],
      parts: {
        texts: { [w.removable]: "Label", [w.selectable]: "Label" },
        adopt: true,
        hug: true,
        anchor: "Label",
        iconBefore: "Leading icon",
        unslot: true,
        frames: { [`Remove ${w.removable}`]: "Remove button" },
        iconIn: { "Remove button": "Close icon" },
      },
      order: ["Tag", "Tag / Selectable"],
      sets: [
        {
          name: "Tag",
          keepFill: true,
          description: `${spec.summary}\n\nA removable value: what the person chose, with an × button that removes it. Medium (the default) in filter bars beside small buttons and in forms; Small in dense desktop toolbars. The leading icon is optional; the × is always there.\n\nDocumentation: /components/tag`,
          props: [
            { type: "TEXT", name: "Label", part: "Label", value: w.removable },
            { type: "BOOLEAN", name: "Show leading icon", part: "Leading icon", value: false },
            { type: "INSTANCE_SWAP", name: "Leading icon", part: "Leading icon", icon: w.icon },
          ],
          proto: [],
        },
        {
          name: "Tag / Selectable",
          axes: { Size: sizes, Selected: w.selected, State: w.states },
          keepFill: true,
          parts: { byState: [{ when: { Selected: on }, from: "Leading icon", to: "Tick" }] },
          description: `A filter chip that turns on and off: On draws its tick, the indigo tint and the indigo edge, so the state is never colour alone. Medium (the default) above lists and tables; Small in dense desktop toolbars.\n\nDocumentation: /components/tag`,
          props: [{ type: "TEXT", name: "Label", part: "Label", value: w.selectable }],
          proto: [{ from: { State: "Default" }, to: { State: "Hover" }, trigger: "MOUSE_ENTER" }, { from: { State: "Hover" }, to: { State: "Default" }, trigger: "MOUSE_LEAVE" }, ...flips],
        },
      ],
      defaults: { Selected: off },
    };
  },
  // One look in three sizes (the size follows the text beside it); no State axis (the reduced-motion arc is the one
  // drawn: Figma draws it still). Brand only: the current tone takes the colour of the text around it, which a
  // component cannot inherit.
  spinner: (w) => ({
    axes: { Size: w.sizes },
    defaults: { Size: String(propDefault("size")) },
    dropStates: ["default", "reduced-motion"],
    parts: { texts: { [w.label]: "Label" }, anchor: "Label", iconBefore: "Spinner", hug: true },
    sets: [
      {
        name: "Spinner",
        unpad: true, // the import merges the kit's padded holder into the spinner: the spinner itself has none
        description: `${spec.summary}\n\n20 (the default) beside body text, 16 beside caption text, 24 on its own in a region. Show label off only when visible words beside it already say what is loading. Figma draws the arc still; in the product it turns once a second.\n\nDocumentation: /components/spinner`,
        props: [
          { type: "TEXT", name: "Label", part: "Label", value: w.label },
          { type: "BOOLEAN", name: "Show label", part: "Label", value: true },
        ],
      },
    ],
    proto: [],
  }),
  // A plain rule, horizontal or vertical, and the horizontal one with its short centred label: three variants
  // (a vertical divider has no label). One look: no State axis.
  divider: (w) => ({
    axes: { Orientation: w.orientations, "Show label": w.show },
    defaults: { Orientation: w.orientations[0], "Show label": w.show[0] },
    dropStates: ["default"],
    // The import names the rules "Container" (no label) and "Text" (beside the label); both are the Rule, and stretch.
    parts: { texts: { [w.label]: "Label" }, anchor: "Label", rename: { Container: "Rule", Text: "Rule" }, fill: ["Rule"] },
    sets: [
      {
        name: "Divider",
        unpad: true, // the kit's p-8 holder became the variant: the divider itself has no padding
        description: `${spec.summary}\n\nHorizontal (the default) between stacked groups; vertical between items in a row that stretches. The label (one to three words, such as or) is for horizontal dividers only. The space around it comes from the layout.\n\nDocumentation: /components/divider`,
        props: [{ type: "TEXT", name: "Label", part: "Label", value: w.label }],
      },
    ],
    proto: [],
  }),
};
if (CONFIG[id]) {
  const c = CONFIG[id](kitWords());
  const missingP = new Set();
  // A size's height token, or its box token (a checkbox's square box: bound to the box's width and height).
  const tok = (t) => variables[t] ?? (missingP.add(t), null);
  const sizes = Object.fromEntries((spec.sizes || []).map((z) => [SIZE_TITLES[z.name], z.height ? { height: tok(z.height.token), ...(z.width ? { width: tok(z.width.token) } : {}) } : z.box ? { height: tok(z.box.token), square: true } : { height: null }]));
  const axes = {};
  if ((spec.sizes || []).length) axes.Size = spec.sizes.map((z) => SIZE_TITLES[z.name]);
  Object.assign(axes, c.axes || {});
  const states = spec.states.filter((s) => !(c.dropStates || []).includes(s.name)).map((s) => title(s.name));
  if (states.length) axes.State = states; // a read-only component (a badge) has no State axis
  // A config may order the axes (the order of the variant's name and the property panel; the last is the grid's columns).
  if (c.axisOrder) { const all = { ...axes }; for (const k of Object.keys(axes)) delete axes[k]; for (const k of c.axisOrder) if (all[k]) axes[k] = all[k]; for (const k of Object.keys(all)) if (!(k in axes)) axes[k] = all[k]; }
  const DATA = {
    kind: "paired",
    component: spec.title ?? spec.name,
    docs: `/components/${id}`,
    description: `${spec.summary}\n\nDocumentation: /components/${id}`,
    axes,
    defaults: { ...DEFAULTS, ...(c.defaults || {}) },
    sizes,
    width: c.width,
    parts: c.parts,
    sets: c.sets,
    proto: c.proto,
    order: c.order,
    nestSets: c.nestSets,
    iconPage: ICON_PAGE,
    iconSection: ICON_SECTION,
    ...motion,
  };
  if (missingP.size) console.warn(`not in DS TEST: ${[...missingP].join(", ")}`);
  // Only the shared head and the paired block, without comment lines (use_figma takes at most 50,000 characters).
  // A step the engine marks /*@<key>*/ … /*@end*/ is kept only when this component's parts name its key (each such step
  // runs only then anyway), so every component's script stays short as the engine grows.
  const used = new Set([c.parts, ...c.sets.map((s) => s.parts)].flatMap((x) => Object.keys(x || {})));
  const source = readFileSync(path.join(here, "figma-make-components.js"), "utf8")
    .replace(/\/\*@(\w+)\*\/([\s\S]*?)\/\*@end\*\//g, (_, k, body) => (used.has(k) ? body : ""))
    .replace(/\/\* -+ 1\. tidy a converted variant[\s\S]*?(?=\/\* =+ paired kits)/, "")
    .replace(/\/\* -+ per sheet -+ \*\/[\s\S]*$/, "")
    .split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  // --relayout: only the shared head and the grid, run alone on the sets already made (no kit is read, nothing is
  // made): the default-first order applied to existing sets in place.
  const relayout = process.argv.includes("--relayout");
  // (without the lookups only the build uses: variables, styles, binding helpers)
  const body = relayout
    ? source.slice(0, source.indexOf("/* ================= paired kits")).split("\n").filter((l) => !/^const (vars|V|TS|ES|PS|stats|miss|getV|byId|resolveNum|numVar|colourOf|solid|rebind|bindNum|nameOf) =/.test(l) && !/^\s*$/.test(l) && !/^(\/\*|   \S)/.test(l)).join("\n")
    : source.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.trimStart()).filter(Boolean).join("\n"); // and without its block comments, indentation and blank lines: the script stays under use_figma's 50,000 characters
  const data = relayout ? { kind: DATA.kind, axes: DATA.axes, defaults: DATA.defaults, sets: DATA.sets.map((x) => ({ name: x.name, axes: x.axes })), order: DATA.order, relayout: true } : DATA;
  const script = body.replace('"__PAGE__"', JSON.stringify(pages[id])).replace("__DATA__", JSON.stringify(data));
  mkdirSync(path.join(ROOT, "figma", "components"), { recursive: true });
  const out = path.join(ROOT, "figma", "components", `${id}${relayout ? "-relayout" : ""}.js`);
  writeFileSync(out, script);
  console.log(`wrote ${path.relative(ROOT, out)} (${script.length} characters, page ${pages[id]}, paired, axes ${Object.entries(axes).map(([k, v]) => `${k} ${v.length}`).join(" x ")}, defaults ${JSON.stringify(DATA.defaults)})`);
  process.exit(0);
}
const STATE_TITLES = { default: "Default", hover: "Hover", "focus-visible": "Focus", focus: "Focus", pressed: "Pressed", disabled: "Disabled", loading: "Loading" };

/* Each token a variant names, by the Figma object it binds to; a token Figma does not have is reported. */
const missing = new Set();
const v = (t) => (t ? variables[t] ?? (missing.add(t), null) : null);
const tokens = {};
for (const variant of spec.variants) {
  const h = sentence(variant.name);
  tokens[h] = {};
  for (const [state, parts] of Object.entries(variant.tokens)) {
    const bg = parts.background?.token;
    const gradient = bg && bg.startsWith("gradient-");
    tokens[h][STATE_TITLES[state]] = {
      fill: gradient ? null : v(bg),
      fillStyle: gradient ? paintStyles[bg] ?? (missing.add(bg), null) : null,
      veil: v(parts.veil?.token),
      label: v(parts.label?.token),
      border: v(parts.border?.token),
      effectStyle: parts.shadow?.token ? effectStyles[parts.shadow.token] ?? (missing.add(parts.shadow.token), null) : null,
      ring: v(parts.outline?.token),
    };
  }
}
/* The primary's lit edge is not in the spec's table (button.tsx tokenExtra names it). */
const litEdge = { Primary: v("border-action-edge") };
const sizes = Object.fromEntries(
  spec.sizes.map((z) => [
    SIZE_TITLES[z.name],
    { height: v(z.height.token), padX: v(z.paddingX.token), padY: v(z.paddingY.token), gap: v(z.gap.token), icon: v(z.icon.token), textStyle: textStyles[z.label.style] ?? (missing.add(z.label.style), null) },
  ]),
);
const intent = spec.summary;
const DATA = {
  component: spec.title ?? spec.name,
  docs: `/components/${id}`,
  description: `${intent}\n\nOne primary per view; quieter variants for everything else; red only for deleting or irreversible actions. Labels grow in translation: the button hugs its label, never a fixed width.\n\nDocumentation: ${`/components/${id}`}`,
  docsBase: "",
  sets: [
    { name: spec.title ?? spec.name, label: "Submit claim", iconOnly: false },
    { name: `${spec.title ?? spec.name} / Icon only`, iconOnly: true },
  ],
  axes: {
    Hierarchy: spec.variants.map((x) => sentence(x.name)),
    Size: spec.sizes.map((z) => SIZE_TITLES[z.name]),
    State: spec.states.map((s) => STATE_TITLES[s.name]),
  },
  defaults: DEFAULTS,
  noBox: ["Link"],
  onBrand: spec.variants.filter((x) => x.name.startsWith("on-brand")).map((x) => sentence(x.name)),
  backdropStyle: paintStyles["gradient-brand"],
  buttonRadius: v("button-radius"),
  duration: (parseFloat(shared("duration-fast")) || 150) / 1000,
  easing: { type: "CUSTOM_CUBIC_BEZIER", easingFunctionCubicBezier: { x1, y1, x2, y2 } },
  tokens,
  litEdge,
  sizes,
};
if (missing.size) console.warn(`not in DS TEST: ${[...missing].join(", ")}`);
// The Button path leaves out the paired block (use_figma takes at most 50,000 characters).
const source = readFileSync(path.join(here, "figma-make-components.js"), "utf8").replace(/\/\* =+ paired kits[\s\S]*?(?=\/\* -+ per sheet -+ \*\/)/, "");
const script = source.replace('"__PAGE__"', JSON.stringify(pages[id])).replace("__DATA__", JSON.stringify(DATA));
mkdirSync(path.join(ROOT, "figma", "components"), { recursive: true });
const out = path.join(ROOT, "figma", "components", `${id}.js`);
writeFileSync(out, script);
console.log(`wrote ${path.relative(ROOT, out)} (${script.length} characters, page ${pages[id]}, defaults ${JSON.stringify(DATA.defaults)})`);
