// Static engine: the lint-usage rules, plus the global/ and pattern/ rules that can be read from the
// source. Every rule id and its text come from the rule loader (rules.mjs); this file only holds the
// detection. A rule that cannot be told from the source stays a review item (see AUTOMATED).
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DOCS, ROOT, SPECS, ts } from "./paths.mjs";
import { finding } from "./findings.mjs";
import { ancestors, attrs, branches, classStrings, classTokens, elements, exclusive, hasContent, hasSpread, imports, inMapCallback, isIntrinsic, lineAt, opening, parse, tagName, textOf, viewRoot } from "./jsx.mjs";
import { loadRules } from "./rules.mjs";

let lint = null;
export async function lintUsage() {
  if (!lint) lint = await import(pathToFileURL(path.join(DOCS, "scripts", "lint-usage.mjs")).href);
  return lint;
}

/**
 * The checker's static rules. Pattern rules that another rule already catches name it in `coveredBy`
 * (the finding then carries that rule's id). Everything not listed is a review item.
 */
export const AUTOMATED = {
  static: [
    "global/restyle-component", "global/custom-shadow", "global/z-index-number", "global/xl-breakpoint", "global/clickable-div",
    "global/two-primaries", "global/disabled-submit", "global/new-layout", "global/second-navigation", "global/bottom-nav-items",
    "global/title-case", "global/required-asterisk", "global/missing-lang", "global/truncated-label", "global/status-colour-only",
    "global/no-focus-ring", "global/stacked-overlays", "global/box-in-box", "pattern/review-stacked-overlays", "global/red-for-emphasis",
    "global/routine-celebrate", "global/two-gradients",
    "pattern/list-clickable-row", "pattern/list-raw-table", "pattern/list-one-primary", "pattern/list-toolbar-size", "pattern/list-no-caption", "pattern/list-icon-row-actions", "pattern/list-grid-cols",
    "pattern/dashboard-too-many-figures", "pattern/dashboard-two-primaries", "pattern/dashboard-grid-cols", "pattern/dashboard-chart-unnamed", "pattern/dashboard-alert-stack", "pattern/dashboard-trend-colour-only",
    "pattern/empty-no-illustration", "pattern/empty-two-primaries", "pattern/empty-hand-built",
    "pattern/longform-wide-rows", "pattern/longform-disabled-submit", "pattern/longform-asterisk",
    "pattern/review-document-in-modal", "pattern/review-decide-in-drawer", "pattern/review-gate-without-reason", "pattern/review-red-reject", "pattern/review-count-not-live",
    "pattern/payment-number-input", "pattern/payment-vague-button", "pattern/payment-red-cancel",
    "pattern/record-hand-built-pairs", "pattern/record-one-status", "pattern/record-badge-icon", "pattern/record-tabs-and-sections", "pattern/record-header-actions",
    "pattern/reconcile-truncated", "pattern/settings-state-label", "pattern/settings-nested-tabs", "pattern/settings-disabled-no-reason", "pattern/settings-switch-rebuilt",
    "pattern/statement-chart-unnamed", "pattern/statement-amounts-left", "pattern/single-task-two-primaries", "pattern/single-task-switch-consent", "pattern/single-task-disabled-send",
    "pattern/booking-no-min", "pattern/booking-closed-days", "pattern/booking-disabled-book", "pattern/declaration-destructive-submit", "pattern/declaration-disabled-continue",
  ],
  coveredBy: {
    "pattern/list-status-colour-only": "global/status-colour-only",
    "pattern/reconcile-colour-only": "global/status-colour-only",
  },
};

// Writing: words that are capitalised in the middle of a label for a reason.
const PROPER = new Set("RSSB Rwanda Rwandan Kigali Kinyarwanda English French Français Ikinyarwanda Ejo Heza CBHI Mutuelle MTN Airtel Mobile Money MoMo Bank BK Umucyo Builders Ltd Kicukiro Gasabo Nyarugenge Musanze Huye Rubavu January February March April May June July August September October November December Monday Tuesday Wednesday Thursday Friday Saturday Sunday ID NID TIN PDF CSV SMS OTP USSD RWF FRW QR NIN VAT PIN API URL HR Mrs Mr Dr I".split(" "));
// Words written in lower case somewhere in the rules (specs/*.md, DESIGN.md): common words, so a
// capital in the middle of a label is Title Case; names (Uwase, Kibagabaga) never appear in lower case.
let vocab = null;
function vocabulary() {
  if (vocab) return vocab;
  vocab = new Set();
  const texts = [readFileSync(path.join(ROOT, "DESIGN.md"), "utf8"), ...readdirSync(SPECS).filter((f) => f.endsWith(".md")).map((f) => readFileSync(path.join(SPECS, f), "utf8"))];
  // e-mail addresses and links hold names in lower case (uwase.aline@example.rw): not common words
  for (const t of texts) for (const m of t.replace(/\S+@\S+|https?:\/\/\S+/g, " ").matchAll(/(?<![\w-])[a-z]{3,}(?![\w-])/g)) vocab.add(m[0]);
  return vocab;
}
const common = (w) => vocabulary().has(w.toLowerCase());
// Names of institutions made of common words: written as they are.
const PROPER_NAMES = ["Military Medical Insurance", "King Faisal Hospital", "Rwanda Social Security Board", "National Bank of Rwanda"];
const BANNED_LABELS = /^(ok|okay|yes|no|click here|submit)$/i;

const TEXT_TAGS = new Set(["h1", "h2", "h3", "Button", "Badge", "Link", "TableHead", "TabsTrigger", "SegmentedControlItem", "DropdownMenuItem", "button", "th", "label", "a"]);
const LABEL_ATTRS = new Set(["label", "legend", "backLabel", "submitLabel", "title"]);
// Components whose label attribute is a field or control label (an option's label may be a name).
const LABELLED = new Set(["Input", "Textarea", "Select", "SearchField", "AmountInput", "PhoneInput", "DatePicker", "TimeInput", "IdNumberInput", "Switch", "Checkbox", "FilterMenu", "Field", "FileUpload", "Combobox", "Fieldset", "SwitchGroup", "RadioGroup", "CheckboxGroup", "Button", "Link", "StatCard", "Alert", "EmptyState", "PageHeader", "FormSection", "TableToolbar", "Chart"]);
const ACTION_TAGS = new Set(["Button", "button", "Link", "a", "DropdownMenuItem"]);
const OVERLAYS = new Set(["Modal", "ModalContent", "Drawer", "DrawerContent"]);
const VIEW_SPLIT = new Set(["Modal", "ModalContent", "Drawer", "DrawerContent", "Popover", "PopoverContent", "DropdownMenuContent", "HoverCardContent"]);
const RECORDY = new Set(["record-detail", "support-record", "review-and-decide"]);
const LISTY = new Set(["list-page", "statements", "reconciliation", "master-detail"]);
const ROW = new Set(["TableRow", "TableCell", "tr", "td"]);

const LAYOUT_OK = /^(text-(start|center|end|left|right)|h-full|h-auto|min-h-0|border-0|text-balance|text-pretty)$/;
// Words of a spec's className note ("Never colour, padding or radius") -> the class families they forbid.
const FORBID = {
  colour: /^(bg-|text-(?!(start|center|end|left|right|balance|pretty)$)(?![a-z]+-(regular|medium|bold|accent|standard|\d)$)|border-(?!0$)(?!(t|r|b|l|x|y|s|e)$)(?!\d)|fill-|stroke-|ring-|outline-)/,
  height: /^(h|min-h|max-h|size)-(?!full$|auto$|0$)/,
  padding: /^p[trblxyse]?-/,
  radius: /^rounded/,
  font: /^(font-|leading-|tracking-|text-[a-z0-9]+-(regular|medium|bold|accent|standard)$|text-(display|heading|hero|feature|highlight|content|caption)-)/,
  type: /^(font-|leading-|tracking-|text-[a-z0-9]+-(regular|medium|bold|accent|standard)$|text-(display|heading|hero|feature|highlight|content|caption)-)/,
  shadow: /^shadow/,
};
const DEFAULT_FORBID = ["colour", "height", "padding", "radius", "font"];
/**
 * The classes of an RSSB component's className that restyle it (what global/restyle-component reports),
 * plus any text style or weight: the component draws its own look. Used by rssb fix to remove them.
 */
export function restyleTokens(ctx, tag, toks) {
  const names = new Set([...ctx.specs.values()].flatMap((s) => [s.name, ...(s.parts ?? []).map((p) => p.name ?? p)]));
  if (!names.has(tag) || tag === "Icon") return [];
  const forbid = forbiddenFor(ctx, tag) ?? [];
  return toks.filter((t) => !LAYOUT_OK.test(t.util) && ([...forbid, "font"].some((k) => FORBID[k].test(t.util.replace(/^-/, ""))) || /^text-(xs|sm|base|lg|[2-9]?xl)$/.test(t.util)));
}
/** The class families a component's className must not carry, from its spec (null: not checked). */
function forbiddenFor(ctx, tag) {
  for (const s of ctx.specs.values()) {
    const part = s.name === tag ? s : (s.parts ?? []).find((p) => (p.name ?? p) === tag);
    if (!part) continue;
    const desc = (part.props ?? []).find((p) => p.name === "className")?.description;
    if (!desc) return part === s ? DEFAULT_FORBID : null;
    const never = /Never ([^.(]+)/i.exec(desc)?.[1];
    if (!never) return /layout only/i.test(desc) ? DEFAULT_FORBID : null;
    return Object.keys(FORBID).filter((k) => new RegExp(k === "colour" ? "colou?r" : k, "i").test(never));
  }
  return null;
}

/** Which pattern a file follows: an `rssb-pattern: <id>` comment, the option, or the components it uses. */
export function detectPattern(text, used, option) {
  const R = loadRules();
  const marker = /rssb-pattern:\s*([\w-]+)/.exec(text)?.[1];
  const id = option ?? marker;
  if (id) return R.patterns.find((p) => p.id === id) ?? null;
  let best = null;
  for (const p of R.patterns) {
    const comps = p.components.map((c) => c.replace(/\s.*$/, ""));
    const hit = comps.filter((c) => used.has(c)).length;
    const score = hit / Math.max(comps.length, 1);
    if (hit >= 3 && (!best || score > best.score)) best = { p, score, hit };
  }
  return best?.p ?? null;
}

const isPrimary = (a) => {
  const v = a.get("variant");
  return !v || v.value === "primary";
};
// disabled={state === "disabled"} is a cell of a states table (a specimen of the disabled look), not a gate
const disabledOn = (a) => a.has("disabled") && a.get("disabled").value !== false && !/^\s*\w+(\.\w+)*\s*===?\s*["']disabled["']\s*$/.test(a.get("disabled").expr?.getText() ?? "");

/** Static check of one file's text. Returns findings (see findings.mjs). */
export async function checkText(text, file, options = {}) {
  const { lintText } = await lintUsage();
  const out = [];
  const add = (rule, index, found, expected, fix, extra = {}) => out.push(finding({ rule, file, line: typeof index === "number" ? lineAt(text, index) : index, found, expected, fix, engine: "static", ...extra }));
  // 1. lint-usage (the rules that run today in npm run lint:usage)
  for (const f of lintText(text, file)) out.push(finding({ rule: f.rule, file, line: f.line, found: f.message, expected: f.hint, fix: f.hint, engine: "lint-usage" }));
  if (/\.css$/.test(file)) {
    checkCss(text, add);
    return out;
  }
  if (!/\.(tsx|jsx|ts|js|mjs)$/.test(file)) return out;
  const sf = parse(text, file);
  const imp = imports(sf);
  const all = elements(sf);
  const used = new Set(all.map((e) => tagName(e, sf)).filter((t) => !isIntrinsic(t)));
  const { loadContext } = await lintUsage();
  const ctx = loadContext();
  const rssbNames = new Set([...ctx.specs.values()].flatMap((s) => [s.name, ...(s.parts ?? []).map((p) => p.name ?? p)]));
  const isRssb = (tag) => {
    if (!rssbNames.has(tag)) return false;
    const i = imp.get(tag);
    return !i || /(^|\/)ui\/[\w-]+$/.test(i.module);
  };
  const pattern = detectPattern(text, used, options.pattern);
  const pid = pattern?.id ?? null;
  const pick = (byPattern, fallback) => byPattern[pid] ?? fallback;
  // A whole screen (it has a page title), not a snippet of one component: list rules apply to it.
  const screen = used.has("PageHeader") || all.some((e) => tagName(e, sf) === "h1");
  const at = (n) => n.getStart(sf);
  // An illustration source: a file in an illustrations folder (docs/registry/illustrations, the
  // product's components/illustrations) or one drawn on the illustrations' parts (their aria-hidden
  // Canvas). Everything in it is decoration.
  const illustration =
    /(^|[\\/])illustrations[\\/][^\\/]+$/.test(file) || /data-rssb="illustration"/.test(text) || /import\s*\{[^}]*\bCanvas\b[^}]*\}\s*from\s*["'][^"']*\/parts["']/.test(text);

  // 2. Class lists
  for (const cs of classStrings(sf)) {
    const toks = classTokens(cs.raw, cs.start);
    const set = new Set(toks.map((t) => t.util));
    const elTag = cs.element ? tagName(cs.element, sf) : null;
    for (const t of toks) {
      const u = t.util.replace(/^-/, "");
      if (t.variants.some((v) => v === "xl" || v === "2xl" || v === "max-xl" || v === "max-2xl")) add("global/xl-breakpoint", t.index, `${t.token}`, "sm:, md: or lg: (the system has three breakpoints)", "use lg: or drop the variant");
      if (/^z-(\d+|\[.+\])$/.test(u)) {
        const n = /^z-(\d+)$/.exec(u)?.[1];
        const tok = { 10: "z-sticky", 40: "z-overlay", 50: "z-popover", 60: "z-toast" }[n];
        add("global/z-index-number", t.index, t.token, "z-sticky, z-overlay, z-popover or z-toast", tok ? `replace with ${tok}` : "pick the layer token for the role", { autofix: !!tok });
      }
      if (/^shadow(-|$)/.test(u) && !/^shadow-(subtle|float|none)$/.test(u) && (ctx.presetClasses.has(u) || u.includes("["))) add("global/custom-shadow", t.index, t.token, "shadow-subtle or shadow-float", "use shadow-subtle (resting card) or shadow-float (overlay), or no shadow");
      if (/^(truncate|line-clamp-\d+|line-clamp-\[.+\]|text-ellipsis)$/.test(u)) add(pick({ reconciliation: "pattern/reconcile-truncated" }, "global/truncated-label"), t.index, t.token, "labels and values wrap", `remove ${t.token}`, { autofix: true });
      if (u === "uppercase") add("global/title-case", t.index, "uppercase", "sentence case text, as written", "remove uppercase and write the words in sentence case", { autofix: true });
      if (/^grid-cols-\[.+\]$/.test(u) && (u.split("_").length >= 3 || /\d{3,}px/.test(u))) add("global/new-layout", t.index, t.token, "one of the layouts L1 to L12 (AppShell, MasterDetail, Grid)", "find the intent (rssb layout) and build from its layout's components");
      const gc = /^grid-cols-(\d+)$/.exec(u);
      if (gc && Number(gc[1]) >= 2 && !t.variants.length) {
        const n = Number(gc[1]);
        if (pid === "long-form") {
          if (n >= 3) add("pattern/longform-wide-rows", t.index, t.token, "FormSection columns 1, or 2 for short related fields", "use FormSection columns={2}");
        }
        if (used.has("StatCard") && n > 4 && !pid?.startsWith("list")) add("pattern/dashboard-too-many-figures", t.index, `a row of ${n} figures`, "at most four (member, employer), six (staff)", "keep the figures people act on");
        if (pid === "long-form") {
        } else if (n >= 3 && (pid === "list-page" || pid === "dashboard" || used.has("StatCard") || (cs.element && likeThings(cs.element, sf)))) add(pick({ "list-page": "pattern/list-grid-cols", dashboard: "pattern/dashboard-grid-cols" }, used.has("StatCard") ? "pattern/dashboard-grid-cols" : "global/new-layout"), t.index, t.token, `<Grid columns={${Math.min(n, 4)}}> (one column on phones)`, "use the Grid component");
      }
    }
    // focus ring removed with nothing in its place
    const removes = toks.find((t) => /^(outline-none|outline-0)$/.test(t.util) && (t.variants.length === 0 || t.variants.every((v) => /^(focus|focus-visible|focus-within)$/.test(v))));
    const replaces = toks.some((t) => /^(focus-ring|ring(-.+)?|outline(-.+)?|shadow-focus-ring|focus-ring-error)$/.test(t.util) && t.util !== "outline-none" && t.util !== "outline-0" && t.variants.some((v) => /^(focus|focus-visible)$/.test(v)));
    if (removes && !replaces) add("global/no-focus-ring", removes.index, removes.token, "focus-visible:focus-ring", "add focus-visible:focus-ring", { autofix: true });
    // className on an RSSB component: layout only
    const forbid = elTag && isRssb(elTag) && elTag !== "Icon" ? forbiddenFor(ctx, elTag) : null;
    if (forbid?.length) {
      const bad = toks.filter((t) => !LAYOUT_OK.test(t.util) && forbid.some((k) => FORBID[k].test(t.util.replace(/^-/, ""))));
      if (bad.length) add("global/restyle-component", bad[0].index, `<${elTag} className="${bad.map((b) => b.token).join(" ")}">`, `${elTag}'s own props; its className never sets ${forbid.join(", ")} (its spec)`, "remove those classes; use the component's props (variant, size, padding)");
    }
    void set;
  }

  // 3. Elements
  const primariesByView = new Map();
  for (const el of all) {
    const tag = tagName(el, sf);
    const a = attrs(el, sf);
    const txt = textOf(el, sf);
    const anc = ancestors(el, sf);
    const inside = (names) => anc.find((x) => names.has(x.tag));
    const i0 = at(el);

    if ((tag === "div" || tag === "span") && a.has("onClick")) add("global/clickable-div", i0, `<${tag} onClick>`, "a Button for an action, a Link for a place", "replace with Button or Link");
    if (ROW.has(tag) && a.has("onClick")) add("pattern/list-clickable-row", i0, `<${tag} onClick>`, "the reference in the first cell is the link", "remove onClick; make the reference a Link");
    if (tag === "html" && !a.has("lang")) add("global/missing-lang", i0, "<html> without lang", '<html lang="en"> (rw, fr)', 'add lang="en"');
    if (tag === "main" && !isRssb("AppShell") && !used.has("AppShell")) add("global/new-layout", i0, "a hand-written <main>", "the AppShell draws the one main", "put the screen inside the product's AppShell");

    // Buttons
    const isButton = tag === "Button" && isRssb("Button");
    if (tag === "button") {
      const label = txt || a.get("aria-label")?.value || "";
      if (disabledOn(a) && !a.has("aria-describedby") && (a.get("type")?.value === "submit" || /^(send|submit|continue|next|book|save|pay|confirm)\b/i.test(label))) add(pick({ "long-form": "pattern/longform-disabled-submit", "single-task": "pattern/single-task-disabled-send", "appointment-booking": "pattern/booking-disabled-book", "monthly-declaration": "pattern/declaration-disabled-continue" }, "global/disabled-submit"), i0, `disabled "${label || "submit"}"`, "a working button that shows the errors", "remove disabled; validate on press and show the ErrorSummary");
      if (pid === "payment-flow" && /^(pay|submit|continue)$/i.test(label)) add("pattern/payment-vague-button", i0, `"${label}"`, '"Pay RWF 2,184,000" (the amount)', "repeat the amount in the label");
    }
    if (tag === "input" && a.get("type")?.value === "number" && (pid === "payment-flow" || /amount|phone|rwf/i.test(String(a.get("placeholder")?.value ?? "") + String(a.get("aria-label")?.value ?? "") + String(a.get("name")?.value ?? "")))) add("pattern/payment-number-input", i0, "an amount in a number input", "AmountInput (PhoneInput for a phone number)", "use AmountInput");
    if (isButton) {
      const vRoot = inside(VIEW_SPLIT)?.node ?? viewRoot(el, sf);
      if (isPrimary(a) && !a.has("asChild")) {
        const list = primariesByView.get(vRoot) ?? [];
        // what the Button is, apart from its size: the same Button at three sizes is a size specimen
        const sig = [txt, ...[...a].filter(([n]) => !/^(size|key|className)$/.test(n)).map(([, x]) => x.node.getText(sf))].join("|");
        const map = inMapCallback(el, vRoot);
        // rows of a .map that each set lang are one action bar in several languages, not one per row
        const translated = map && anc.some((x) => attrs(x.node, sf).has("lang"));
        // the return statement it is in: an early return (if (done) return <A/>; return <B/>) is another screen
        let ret = el.parent;
        const T0 = ts();
        while (ret && ret !== vRoot && ret.kind !== T0.SyntaxKind.ReturnStatement && !T0.isFunctionLike(ret)) ret = ret.parent;
        if (ret && ret.kind === T0.SyntaxKind.ReturnStatement) {
          // only a return of the view function itself, not of a callback inside it
          let fn = ret.parent;
          while (fn && fn !== vRoot && !T0.isFunctionLike(fn)) fn = fn.parent;
          if (fn !== vRoot) ret = null;
        } else ret = null;
        list.push({ el, br: branches(el, vRoot), map: map && !translated, sig, size: String(a.get("size")?.value ?? "md"), ret });
        primariesByView.set(vRoot, list);
      }
      const v = a.get("variant")?.value;
      const label = txt || a.get("aria-label")?.value || "";
      const gateDescribed = a.has("aria-describedby");
      if (disabledOn(a) && !gateDescribed) {
        if (/^approve/i.test(label)) add("pattern/review-gate-without-reason", i0, `disabled "${label}" with no reason`, "the reviewed count beside it, pointed to with aria-describedby", "add the count in the footer's start and aria-describedby");
        else if (a.get("type")?.value === "submit" || /^(send|submit|continue|next|book|save|pay|confirm)\b/i.test(label)) {
          const rule = pick({ "long-form": "pattern/longform-disabled-submit", "single-task": "pattern/single-task-disabled-send", "appointment-booking": "pattern/booking-disabled-book", "monthly-declaration": "pattern/declaration-disabled-continue" }, "global/disabled-submit");
          add(rule, i0, `disabled "${label || "submit"}"`, "a working button that shows the errors", "remove disabled; validate on press and show the ErrorSummary");
        }
      }
      if (/^(approve|reject|request changes)/i.test(label) && inside(new Set(["Drawer", "DrawerContent"]))) add("pattern/review-decide-in-drawer", i0, `"${label}" in a Drawer`, "the decision in a Modal opened from the page footer", "move the decision to the ActionFooter");
      if (/^reject/i.test(label) && (v === "destructive" || (v === "destructive-confirm" && !inside(new Set(["Modal", "ModalContent"]))))) add("pattern/review-red-reject", i0, `variant="${v}" Reject in the footer`, 'variant="outline"; destructive-confirm only in the Modal', 'use variant="outline"');
      if ((pid === "payment-flow" ? /^cancel( payment)?$/i : /^(cancel|close|sign out|log out)$/i).test(label) && /^destructive/.test(v ?? "")) add(pid === "payment-flow" ? "pattern/payment-red-cancel" : "global/red-for-emphasis", i0, `variant="${v}" "${label}"`, 'variant="outline" (nothing is destroyed)', 'use variant="outline"', { severity: "warning" });
      if (/submit declaration/i.test(label) && /^destructive/.test(v ?? "")) add("pattern/declaration-destructive-submit", i0, `variant="${v}" "${label}"`, 'variant="primary"', "use the primary Button");
      if (pid === "payment-flow" && /^(pay|submit|continue)$/i.test(label)) add("pattern/payment-vague-button", i0, `"${label}"`, '"Pay RWF 2,184,000" (the amount)', "repeat the amount in the label");
    }

    // Writing: text of controls and labels
    if (TEXT_TAGS.has(tag) && txt) checkWords(txt, i0, `<${tag}>`, add, ACTION_TAGS.has(tag));
    for (const [name, v] of a) if (LABEL_ATTRS.has(name) && typeof v.value === "string" && LABELLED.has(tag)) {
      checkWords(v.value, at(v.node), `${name}="${v.value}"`, add, ACTION_TAGS.has(tag));
      if (/\*\s*$/.test(v.value)) add(pick({ "long-form": "pattern/longform-asterisk" }, "global/required-asterisk"), at(v.node), `${name}="${v.value}"`, 'no asterisk; "(Optional)" on the optional fields', "remove the asterisk", { autofix: true });
    }
    if ((tag === "span" || tag === "abbr" || tag === "sup") && txt === "*" && anc.some((x) => /^(label|Label|legend)$/.test(x.tag) || x.tag === "label")) add(pick({ "long-form": "pattern/longform-asterisk" }, "global/required-asterisk"), i0, "a * after the label", 'no asterisk; "(Optional)" on the optional fields', "remove the asterisk", { autofix: true });
    if (tag === "label" && /\*\s*$/.test(txt) && !opening(el).getText(sf).includes("*")) add(pick({ "long-form": "pattern/longform-asterisk" }, "global/required-asterisk"), i0, `label "${txt}"`, 'no asterisk; "(Optional)" on the optional fields', "remove the asterisk", { autofix: true });

    // Status by colour alone
    if (tag === "Badge" && isRssb("Badge") && !hasContent(el) && !hasSpread(el)) add(pick({ "list-page": "pattern/list-status-colour-only", reconciliation: "pattern/reconcile-colour-only" }, "global/status-colour-only"), i0, "a Badge with no word", "<Badge variant=… showIcon>Approved</Badge>", "write the status word in the Badge");
    if (isIntrinsic(tag) && !hasContent(el)) {
      const cls = a.get("className")?.value;
      if (typeof cls === "string" && /\brounded-full\b/.test(cls) && /\bbg-/.test(cls) && /\b(h|size|w)-(\d|\[)/.test(cls)) {
        const parentText = el.parent && el.parent.kind && ancestors(el, sf)[0] ? textOf(ancestors(el, sf)[0].node, sf) : "";
        // a dot inside an aria-hidden element is decoration (a pointer, a picture), not a status; so is
        // every dot of an illustration, whose aria-hidden Canvas is often in another component or file
        const hidden = illustration || [el, ...ancestors(el, sf).map((x) => x.node)].some((n) => {
          const na = attrs(n, sf);
          const v = na.get("aria-hidden")?.value;
          return v === true || v === "true" || na.get("data-rssb")?.value === "illustration" || tagName(n, sf) === "Canvas";
        });
        if (!parentText && !hidden) add(pick({ "list-page": "pattern/list-status-colour-only", reconciliation: "pattern/reconcile-colour-only" }, "global/status-colour-only"), i0, "a coloured dot with no word", "a Badge with its word", "use <Badge>Status</Badge>");
      }
    }

    // A hand-built empty state: a centred block with a heading and a button, and no EmptyState
    if ((tag === "div" || tag === "section") && /\b(items-center|text-center)\b/.test(String(a.get("className")?.value ?? "")) && !used.has("EmptyState")) {
      const inner = elements(el).slice(1).map((x) => tagName(x, sf));
      if (inner.some((t) => /^h[2-4]$/.test(t)) && inner.some((t) => /^(button|Button)$/.test(t)) && inner.length <= 8 && /\b(no |nothing|not added|empty|yet)\b/i.test(textOf(el, sf))) {
        add("pattern/empty-hand-built", i0, "an empty state built from a centred div", "EmptyState (variant, media, title, description, actions)", "use EmptyState");
        if (!inner.some((t) => t === "img" || /Illustration$/.test(t))) add("pattern/empty-no-illustration", i0, "an empty state without an illustration", "media with the RSSB illustration for the scenario", "use EmptyState with media", { severity: "warning" });
      }
    }
    // Navigation
    if ((tag === "nav" || tag === "aside") && elements(el).filter((x) => /^(a|Link)$/.test(tagName(x, sf))).length >= 3 && !anc.some((x) => x.tag === "AppShell")) add("global/second-navigation", i0, `a hand-made <${tag}> of links`, "the AppShell's SideNavigation (or Tabs / SectionNav inside a page)", "move the items to the product's SideNavigation");
    if (tag === "Icon" && /^(menu|hamburger)/.test(String(a.get("name")?.value)) && anc.some((x) => x.tag === "TopBar" || x.tag === "header")) add("global/second-navigation", i0, "a hamburger of your own in the top bar", "the AppShell's Menu button", "remove it: the AppShell draws the Menu button below 1024");
    if (tag === "BottomNavigation") {
      const items = elements(el).filter((x) => tagName(x, sf) === "BottomNavigationItem");
      if (items.length > 5) add("global/bottom-nav-items", i0, `${items.length} items`, "at most five items", "keep five; move the rest to a More page");
      for (const it of items) if (!textOf(it, sf) && !hasContent(it)) add("global/bottom-nav-items", at(it), "an item without a label", "every item has its word", "write the item's label");
    }

    // Overlays
    if (OVERLAYS.has(tag) && /^(Modal|Drawer)$/.test(tag)) {
      const outer = anc.find((x) => /^(Modal|ModalContent|Drawer|DrawerContent)$/.test(x.tag));
      if (outer) add(pid === "review-and-decide" ? "pattern/review-stacked-overlays" : "global/stacked-overlays", i0, `a ${tag} opened inside a ${outer.tag.replace("Content", "")}`, "one overlay at a time", `close the ${outer.tag.replace("Content", "")} first, or replace its content`);
    }
    // reviewing a document (a decision on it, or the review-and-decide pattern) in a Modal; reading a
    // statement in a Modal is allowed (document-viewer.md, "In a Modal, with the actions in the footer")
    const docModal = tag === "DocumentViewer" ? inside(new Set(["ModalContent", "Modal"])) : null;
    if (docModal && (pid === "review-and-decide" || /\b(approve|reject|accept|request changes|acceptable|decision)\b/i.test(docModal.node.getText(sf)))) add("pattern/review-document-in-modal", i0, "a document reviewed in a Modal", "a Drawer (size lg), so the case stays in view", "open the document in a Drawer");

    // A surface with an edge inside another: an outline Card holding an outline Card, a ListRowCard or a Table
    const edged = (t, xa) => (t === "Card" && (xa.get("variant")?.value ?? "outline") === "outline") || t === "ListRowCard" || t === "Table";
    if (tag === "Card" && isRssb("Card") && edged(tag, a)) {
      const inner = elements(el).slice(1).find((x) => {
        const t = tagName(x, sf);
        return isRssb(t) && edged(t, attrs(x, sf));
      });
      if (inner) add("global/box-in-box", at(inner), `a ${tagName(inner, sf)} with an edge inside an outline Card`, 'fill tiles inside a card (<Card variant="subtle">) or plain rows divided by hairlines', 'make the inner items <Card variant="subtle" padding="md">, or rows with hairlines');
    }

    // A celebration for routine success: confetti belongs to a milestone the person worked for.
    if (tag === "ModalHeader" && a.has("celebrate") && a.get("celebrate").value !== false) {
      const title = elements(el).slice(1).find((x) => tagName(x, sf) === "ModalTitle");
      const words = title ? textOf(title, sf) : "";
      if (/\b(downloaded|saved|updated)\b/i.test(words)) add("global/routine-celebrate", i0, `celebrate on "${words}"`, "confetti only for a milestone the person worked for (an application sent, a registration finished)", "remove celebrate: routine success gets the tick alone", { severity: "warning" });
    }

    // Tables
    if (tag === "Table" && isRssb("Table") && (LISTY.has(pid) || screen) && !elements(el).some((x) => tagName(x, sf) === "TableCaption")) add("pattern/list-no-caption", i0, "a Table without a TableCaption", "<TableCaption visuallyHidden>…</TableCaption>", "add a TableCaption naming the list");
    if (ROW.has(tag) && (tag === "TableRow" || tag === "tr")) {
      const icons = elements(el).filter((x) => {
        const t = tagName(x, sf);
        const xa = attrs(x, sf);
        return (t === "Button" && xa.has("iconOnly")) || ((t === "button" || t === "a") && !textOf(x, sf) && elements(x).some((y) => /^(Icon|svg)$/.test(tagName(y, sf)) || /^[A-Z]/.test(tagName(y, sf))));
      });
      if (icons.length >= 2) add("pattern/list-icon-row-actions", i0, `${icons.length} icon-only actions in a row`, "rows hold no actions: the record link in the primary cell opens the record, which holds them; ticked rows act through the SelectionBar", "remove the row's buttons; link the reference to the record and put actions on ticked rows in a SelectionBar");
    }
    if (tag === "TableToolbar") {
      for (const x of elements(el)) {
        const t = tagName(x, sf);
        if (!/^(Button|SearchField)$/.test(t)) continue;
        const s = attrs(x, sf).get("size")?.value;
        if (s !== "sm" && !attrs(x, sf).has("iconOnly")) add("pattern/list-toolbar-size", at(x), `<${t}${s ? ` size="${s}"` : ""}> in the toolbar`, 'size="sm" for every toolbar control', 'set size="sm"');
      }
    }
    if (tag === "TableCell" && (pid === "statements" || LISTY.has(pid)) && /^(RWF\s*)?[\d,.]{4,}$/.test(txt) && a.get("align")?.value !== "end") add("pattern/statement-amounts-left", i0, `amount "${txt}" aligned to the start`, 'align="end" on the TableHead and every TableCell', 'add align="end"');
    if (tag === "TableHead" && /\((RWF|FRW|USD)\)|\bamount\b/i.test(txt) && a.get("align")?.value !== "end") add("pattern/statement-amounts-left", i0, `amount column "${txt}" aligned to the start`, 'align="end" on the TableHead and its cells', 'add align="end"');

    // Figures and charts
    if (tag === "Chart" && (!a.has("title") || !a.has("summary"))) add(pick({ statements: "pattern/statement-chart-unnamed" }, "pattern/dashboard-chart-unnamed"), i0, `a Chart without ${!a.has("title") ? "title" : "summary"}`, "title and a one-sentence summary", "add title and summary");
    if (tag === "StatCard" && a.has("change") && (!a.has("trend") || !a.has("changeContext"))) add("pattern/dashboard-trend-colour-only", i0, "a change without its trend or context", 'change with trend, tone and changeContext ("vs last week")', "add trend and changeContext");
    if (tag === "EmptyState" && isRssb("EmptyState") && !a.has("media") && (pid === "first-run" || !a.has("icon")) && (a.get("variant")?.value ?? "empty") === "empty") add("pattern/empty-no-illustration", i0, "an EmptyState without media", "media with the RSSB illustration for the scenario", "add media={<…Illustration />} from the RSSB set", { severity: "warning" });

    // Forms and settings
    if (pid === "payment-flow" && /^(Input)$/.test(tag) && isRssb("Input") && /\b(amount|phone|telephone|mobile number)\b/i.test(String(a.get("label")?.value ?? ""))) add("pattern/payment-number-input", i0, `Input "${a.get("label").value}"`, /phone|telephone|mobile/i.test(a.get("label").value) ? "PhoneInput" : "AmountInput", "use the component that formats it");
    if (tag === "Switch") {
      const lab = String(a.get("label")?.value ?? txt ?? "");
      if (/^(on|off|enable|disable|turn (on|off))\b/i.test(lab)) add("pattern/settings-state-label", i0, `Switch "${lab}"`, 'the setting\'s name ("SMS reminders")', "name the setting, not its state");
      if (disabledOn(a) && !a.has("description")) add("pattern/settings-disabled-no-reason", i0, "a disabled Switch with no reason", "description says why and who can change it", "add a description");
      if (pid === "single-task" || /^(i |i've |i have )|\b(confirm|declare|agree)\b/i.test(lab)) add("pattern/single-task-switch-consent", i0, `a declaration on a Switch ("${lab}")`, "a Checkbox the person ticks", "use Checkbox");
    }
    if ((tag === "button" && a.get("role")?.value === "switch") || (tag === "input" && a.get("role")?.value === "switch")) add("pattern/settings-switch-rebuilt", i0, `a switch drawn from <${tag}>`, "the RSSB Switch in a SwitchGroup", "use Switch");
    if (tag === "table" && (LISTY.has(pid) || screen)) add("pattern/list-raw-table", i0, "a hand-built <table>", "Table, TableHeader, TableRow, TableHead, TableCell (and TableToolbar)", "use the Table parts", { autofix: true });
    if (RECORDY.has(pid) && (tag === "div" || tag === "section") && /\bgrid-cols-\d/.test(String(a.get("className")?.value ?? ""))) {
      const kids = el.children ? el.children.filter((c) => c.kind !== undefined && !(ts().isJsxText(c) && !c.text.trim())) : [];
      if (kids.length >= 2 && kids.every((c) => (ts().isJsxElement(c)) && /^(span|p|div|dt|dd|strong)$/.test(tagName(c, sf)) && !elements(c).slice(1).length)) add("pattern/record-hand-built-pairs", i0, "label and value pairs built from a div grid", "DescriptionList and DescriptionItem (date and amount props)", "use DescriptionList");
    }
    if (tag === "dl" && RECORDY.has(pid)) add("pattern/record-hand-built-pairs", i0, "a hand-built <dl>", "DescriptionList and DescriptionItem (date and amount props)", "use DescriptionList");
    if (tag === "Tabs" && anc.some((x) => x.tag === "Tabs")) add(pick({ "record-detail": "pattern/record-tabs-and-sections", "support-record": "pattern/record-tabs-and-sections" }, "pattern/settings-nested-tabs"), i0, "Tabs inside Tabs", "one level of groups", "split the inner group into FormSections");
    if (tag === "SlotPicker" && pid === "appointment-booking") {
      if (!a.has("min")) add("pattern/booking-no-min", i0, "a SlotPicker without min", "min = the first bookable day", "add min");
      if (!a.has("isDateUnavailable")) add("pattern/booking-closed-days", i0, "a SlotPicker without closed days", "isDateUnavailable for weekends and holidays", "add isDateUnavailable");
    }

    // Page header and footer
    if (tag === "PageHeader") {
      const b = a.get("badge")?.expr;
      if (b && (b.getText(sf).match(/<Badge\b/g) ?? []).length > 1) add("pattern/record-one-status", at(b), "more than one Badge in the header", "one status Badge; its history in a Timeline", "keep one Badge");
      if (b && /showDot/.test(b.getText(sf))) add("pattern/record-badge-icon", at(b), "the record's Badge with a dot", "<Badge showIcon> on record pages", "use showIcon instead of showDot");
      const act = a.get("actions")?.expr;
      // the trigger of the Dropdown menu that holds the rest is not one of the two
      if (act && (act.getText(sf).replace(/<DropdownMenuTrigger\b[\s\S]*?<\/DropdownMenuTrigger>/g, "").match(/<Button\b/g) ?? []).length > 2) add("pattern/record-header-actions", at(act), "more than two Buttons in the header", "two at most; the rest in a Dropdown menu", "move the extra actions to a DropdownMenu");
    }
    if (tag === "ActionFooter") {
      const s = a.get("start")?.expr;
      if (s && /\d+\s+of\s+\d+/.test(s.getText(sf)) && !/role=["{]?["']?status/.test(s.getText(sf))) add("pattern/review-count-not-live", at(s), "the reviewed count without role=\"status\"", 'role="status" on the count', 'add role="status"');
    }
  }

  // Gradient surfaces: one in the content panel, plus at most one promo card in the side menu.
  if (screen) {
    const GRADIENT = /(?:^|\s|:)bg-gradient-(brand|brand-deep|hero|promo|wash)(?=\s|$)/;
    const content = [];
    const menuPromos = [];
    for (const el of all) {
      const tag = tagName(el, sf);
      const a = attrs(el, sf);
      if (tag === "PromoCard") (a.get("size")?.value === "compact" ? menuPromos : content).push(el);
      else if (tag === "MemberSummary") content.push(el);
      else if (isIntrinsic(tag) && GRADIENT.test(String(a.get("className")?.value ?? ""))) content.push(el);
    }
    if (content.length > 1) add("global/two-gradients", at(content[1]), `${content.length} gradient surfaces in the content`, "one gradient surface in the content panel (and the side menu's promo card beside it)", "keep one; the others plain surfaces");
    if (menuPromos.length > 1) add("global/two-gradients", at(menuPromos[1]), `${menuPromos.length} promo cards in the side menu`, "one promo card in a menu", "keep the one that matters now");
  }

  // Tabs and SectionNav on one record
  if (used.has("Tabs") && used.has("SectionNav")) add("pattern/record-tabs-and-sections", at(all.find((e) => tagName(e, sf) === "SectionNav")), "Tabs and a SectionNav on one screen", "one way through the record", "keep Tabs or SectionNav, not both");

  // Two primaries per view
  for (const [, list] of primariesByView) {
    const specimen = list.length >= 2 && !list.some((p) => p.map) && new Set(list.map((p) => p.sig)).size === 1 && new Set(list.map((p) => p.size)).size === list.length;
    if (specimen) continue;
    const visible = [];
    for (const p of list) {
      if (p.map) visible.push(p, p);
      else if (!visible.some((q) => exclusive(q.br, p.br) || (q.ret && p.ret && q.ret !== p.ret))) visible.push(p);
    }
    if (visible.length >= 2) {
      const second = list.find((p) => p.map) ?? list[1];
      const rule = pick({ "list-page": "pattern/list-one-primary", dashboard: "pattern/dashboard-two-primaries", "single-task": "pattern/single-task-two-primaries", "first-run": "pattern/empty-two-primaries" }, "global/two-primaries");
      add(rule, at(second.el), second.map ? "a primary Button in every row" : `${list.length} primary Buttons in one view`, "one primary; the rest outline, secondary or links", 'give the others variant="outline" (or secondary, link)');
    }
  }

  // Figures and alerts on the page
  // the banner StatCard is the next step (the thing to do now), not one of the figures
  const stat = all.filter((e) => tagName(e, sf) === "StatCard" && attrs(e, sf).get("variant")?.value !== "banner");
  if (stat.length > 4 && (pid === "dashboard" || pid === null)) add("pattern/dashboard-too-many-figures", at(stat[4]), `${stat.length} StatCards`, "at most four (member, employer), six (staff)", "keep the figures people act on", { severity: stat.length > 6 ? "error" : "warning" });
  const alerts = all.filter((e) => tagName(e, sf) === "Alert");
  if (pid === "dashboard" && alerts.length > 1) add("pattern/dashboard-alert-stack", at(alerts[1]), `${alerts.length} Alerts`, "one Alert for the most urgent thing", "keep one; move the rest where they belong");

  const { markFixable } = await import("./fix.mjs");
  return (await markFixable(out, text)).map((f) => ({ ...f, pattern: pid }));
}

/** Does a grid hold like things (cards, figures, list items) rather than parts of one field? */
function likeThings(el, sf) {
  return elements(el).slice(1).some((x) => /^(Card|StatCard|CardSelectable|ListRowCard|li|article)$/.test(tagName(x, sf)));
}

function checkWords(s, index, where, add, action = false) {
  const t = s.trim();
  if (!t || t.length < 2 || /[{}<>=]/.test(t)) return;
  if (action && BANNED_LABELS.test(t)) return add("global/title-case", index, `${where} "${t}"`, 'the verb with its object ("Send claim")', "write what the action does");
  const plain = PROPER_NAMES.reduce((x, n) => x.split(n).join("Qname"), t);
  const words = plain.split(/\s+/).map((w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "")).filter(Boolean);
  const caps = words.filter((w) => w.length >= 3 && /^[\p{Lu}]+$/u.test(w) && !PROPER.has(w) && common(w));
  if (caps.length && caps.length === words.filter((w) => w.length >= 3 && !PROPER.has(w) && /^[\p{Lu}]+$/u.test(w)).length && caps.length === words.filter((w) => w.length >= 3 && !PROPER.has(w)).length) return add("global/title-case", index, `${where} "${t}"`, "sentence case", `write "${sentence(t)}"`, { autofix: false });
  if (words.length >= 2) {
    // a capital after a name is part of the name (Kibagabaga Hospital)
    const afterName = (i) => i > 0 && /^\p{Lu}/u.test(words[i - 1]) && !common(words[i - 1]) && !PROPER.has(words[i - 1]) && words[i - 1] !== "Qname";
    const later = words.slice(1).filter((w, j) => !afterName(j + 1)).filter((w) => w.length >= 4 && !PROPER.has(w) && !/\d/.test(w) && (common(w) || /^\p{Ll}/u.test(w)));
    const capped = later.filter((w) => /^\p{Lu}\p{Ll}/u.test(w));
    if (capped.length && capped.length === later.length) add("global/title-case", index, `${where} "${t}"`, "sentence case", `write "${sentence(t)}"`, { severity: "warning" });
  }
}
const sentence = (t) => {
  const lower = t
    .split(/(\s+)/)
    .map((w, i) => (PROPER.has(w.replace(/[^\p{L}]/gu, "")) ? w : w.toLowerCase()))
    .join("");
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

function checkCss(text, add) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  for (const m of clean.matchAll(/box-shadow\s*:\s*([^;}]+)/g)) if (!/^\s*(none|var\(--rssb-shadow-(subtle|float|control|focus-ring)\))\s*$/.test(m[1])) add("global/custom-shadow", m.index, `box-shadow: ${m[1].trim()}`, "var(--rssb-shadow-subtle) or var(--rssb-shadow-float)", "use the shadow token");
  for (const m of clean.matchAll(/z-index\s*:\s*(-?\d+)/g)) add("global/z-index-number", m.index, `z-index: ${m[1]}`, "var(--rssb-z-sticky|overlay|popover|toast)", "use the layer token");
  for (const m of clean.matchAll(/([^{}]*:focus[^{}]*)\{([^}]*)\}/g)) if (/outline\s*:\s*(none|0)\b/.test(m[2]) && !/box-shadow|outline\s*:\s*(var|\d+px\s+solid)/.test(m[2].replace(/outline\s*:\s*(none|0)\b/, ""))) add("global/no-focus-ring", m.index + m[1].length, `outline removed on ${m[1].trim()}`, "the focus ring (var(--rssb-shadow-focus-ring))", "keep a visible focus style");
  for (const m of clean.matchAll(/text-transform\s*:\s*uppercase/g)) add("global/title-case", m.index, "text-transform: uppercase", "sentence case", "remove text-transform");
  for (const m of clean.matchAll(/text-overflow\s*:\s*ellipsis/g)) add("global/truncated-label", m.index, "text-overflow: ellipsis", "labels wrap", "remove the ellipsis");
}

export async function checkFile(file, options) {
  return checkText(readFileSync(file, "utf8"), file, options);
}
