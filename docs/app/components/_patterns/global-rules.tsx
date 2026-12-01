import type { ReactNode } from "react";
import { Code } from "@/components/docs/Typography";
import type { PatternCheck } from "@/components/docs/PatternDocPage";

/*
 * Docs only: the Don'ts that apply to every RSSB screen, whatever its pattern. Patterns overview
 * draws them; How rules are enforced counts them. specs/patterns-overview.md carries the same
 * rows for agents (tests/patterns-overview.test.mjs keeps the two the same). A rule id without a
 * slash is a lint:usage rule that runs today; global/ ids are the checker's.
 */
export type GlobalRule = { rule: string; check: PatternCheck; text: ReactNode };
export type GlobalRuleGroup = { id: string; title: string; rules: GlobalRule[] };

export const GLOBAL_RULES: GlobalRuleGroup[] = [
  {
    id: "tokens",
    title: "Tokens and styling",
    rules: [
      { rule: "colour-literal", check: "lint", text: <>Don&apos;t write a hex code, an rgb or hsl colour function or a named colour anywhere: a semantic token class (<Code>bg-surface</Code>, <Code>text-secondary</Code>).</> },
      { rule: "arbitrary-length", check: "lint", text: <>Don&apos;t write raw pixels or arbitrary values (<Code>p-[12px]</Code>, <Code>w-[120px]</Code>): the spacing scale (<Code>p-12</Code>).</> },
      { rule: "unknown-class", check: "lint", text: <>Don&apos;t use Tailwind&apos;s own palette, spacing or weights (<Code>bg-white</Code>, <Code>p-6</Code>, <Code>font-bold</Code>): only RSSB preset classes exist.</> },
      { rule: "primitive-colour", check: "lint", text: <>Don&apos;t use primitive colours (primary-600, neutral-500) in product code: the semantic token that names the role.</> },
      { rule: "chrome-class", check: "lint", text: <>Don&apos;t copy the docs site&apos;s own classes or variables (<Code>text-text-muted</Code>, <Code>--color-*</Code>): they are not part of the system.</> },
      { rule: "global/restyle-component", check: "lint", text: <>Don&apos;t restyle a component through <Code>className</Code> (colour, height, padding, radius, font): className is for layout only.</> },
      { rule: "global/custom-shadow", check: "lint", text: <>Don&apos;t write a <Code>box-shadow</Code> or a shadow class other than <Code>shadow-subtle</Code> and <Code>shadow-float</Code>.</> },
      { rule: "global/z-index-number", check: "lint", text: <>Don&apos;t write a z-index number: <Code>z-sticky</Code>, <Code>z-overlay</Code>, <Code>z-popover</Code>, <Code>z-toast</Code>.</> },
      { rule: "global/xl-breakpoint", check: "lint", text: <>Don&apos;t use <Code>xl:</Code> or <Code>2xl:</Code>: the system has three breakpoints, <Code>sm</Code>, <Code>md</Code> and <Code>lg</Code>.</> },
    ],
  },
  {
    id: "components",
    title: "Components",
    rules: [
      { rule: "raw-element", check: "lint", text: <>Don&apos;t write a raw <Code>&lt;button&gt;</Code>, <Code>&lt;input&gt;</Code>, <Code>&lt;select&gt;</Code> or <Code>&lt;table&gt;</Code> where a component exists.</> },
      { rule: "unknown-prop", check: "lint", text: <>Don&apos;t pass a prop a component does not have (props from another library, a made-up <Code>color</Code>).</> },
      { rule: "unknown-value", check: "lint", text: <>Don&apos;t pass a value a prop does not allow (<Code>variant=&quot;danger&quot;</Code>, <Code>size=&quot;xl&quot;</Code>).</> },
      { rule: "global/clickable-div", check: "lint", text: <>Don&apos;t put <Code>onClick</Code> on a <Code>div</Code> or <Code>span</Code>: a Button for an action, a Link for a place.</> },
      { rule: "global/two-primaries", check: "lint", text: <>Don&apos;t put two primary Buttons in one view: one main action; the rest are outline, secondary or links.</> },
      { rule: "global/disabled-submit", check: "lint", text: <>Don&apos;t disable a submit Button to say something is missing: it works and shows the errors. The one exception is a work-gated Approve, with its reason beside it.</> },
      { rule: "global/modal-long-form", check: "review", text: <>Don&apos;t put a long or multi-step form in a Modal: a page, a Form or wizard, or a Drawer for a short side task.</> },
      { rule: "global/stacked-overlays", check: "render", text: <>Don&apos;t open a Modal on a Drawer, a Drawer on a Drawer or a Modal on a Modal: close one first, or replace its content.</> },
      { rule: "global/table-no-states", check: "review", text: <>Don&apos;t ship a Table without its empty, no-results and loading states, or a long one without Pagination.</> },
      { rule: "global/empty-no-illustration", check: "review", text: <>Don&apos;t draw an EmptyState without an illustration from the RSSB set when one fits.</> },
    ],
  },
  {
    id: "icons",
    title: "Icons",
    rules: [
      { rule: "icon-import", check: "lint", text: <>Don&apos;t import icons from another library: every icon is <Code>&lt;Icon name=&quot;…&quot; /&gt;</Code> from the RSSB set.</> },
      { rule: "raw-svg", check: "lint", text: <>Don&apos;t draw a raw <Code>&lt;svg&gt;</Code> or a text glyph as an icon: report a missing icon instead.</> },
      { rule: "button-icon-only-label", check: "lint", text: <>Don&apos;t leave an icon-only control without <Code>aria-label</Code>.</> },
      { rule: "icon-bulk-in-control", check: "lint", text: <>Don&apos;t put a bulk (two-tone) icon inside a control: controls use linear icons.</> },
      { rule: "icon-bold-in-control", check: "lint", text: <>Don&apos;t use a bold icon as a control&apos;s resting look: bold marks a selected or active state.</> },
    ],
  },
  {
    id: "layout",
    title: "Layout and navigation",
    rules: [
      { rule: "global/new-layout", check: "lint", text: <>Don&apos;t invent a layout or build a screen outside the AppShell: every screen is one of L1 to L12; when none fits, the closest and an <Code>RSSB-GAP</Code> marker.</> },
      { rule: "global/second-navigation", check: "lint", text: <>Don&apos;t add a second side navigation or a hamburger of your own in the Top bar: the AppShell has the one navigation.</> },
      { rule: "side-nav-logo", check: "lint", text: <>Don&apos;t draw a side menu without the RSSB logo: every <Code>SideNavigationHeader</Code> takes <Code>{'logo={<img src="/rssb-logo.svg" alt="" />}'}</Code>, then the product&apos;s name and the organisation or role.</> },
      { rule: "global/floating-side-menu", check: "review", text: <>Don&apos;t draw the side menu as a card floating in the window (a margin, a border, a radius around it), or a filled brand bar across the top: the AppShell puts the menu flush to the window&apos;s start edge, top to bottom, on one tinted canvas with the Top bar&apos;s strip, and the page is the white panel set into it.</> },
      { rule: "global/box-in-box", check: "lint", text: <>Don&apos;t put a surface with an edge inside another (an outline Card, a ListRowCard or a Table inside an outline Card): inside a card, items are fill tiles (<Code>&lt;Card variant=&quot;subtle&quot;&gt;</Code>) or plain rows divided by hairlines; figure tiles are fills.</> },
      { rule: "global/two-gradients", check: "lint", text: <>Don&apos;t put two gradient surfaces in the content panel, or two promo cards in the side menu: one gradient surface in the content (a MemberSummary, a promo banner, a landing page&apos;s intro), and the side menu&apos;s one promo card beside it.</> },
      { rule: "global/routine-celebrate", check: "lint", text: <>Don&apos;t celebrate routine success (a file downloaded, details saved or updated): <Code>celebrate</Code> and its confetti are for a milestone the person worked for (an application sent, a registration finished).</> },
      { rule: "global/rules-between-parts", check: "review", text: <>Don&apos;t put lines between the parts of a page (under the Top bar, under the PageHeader, between sections): space separates them. Lines are for rows of data and the edges of cards and fields.</> },
      { rule: "global/repeated-page-title", check: "review", text: <>Don&apos;t show a big title that repeats the menu item: the Top bar&apos;s breadcrumb says where you are and is the page&apos;s one way back (never a back link and a breadcrumb on the same screen), so on every page reached from the side menu the PageHeader is <Code>{'<PageHeader title="…" hideTitle />'}</Code> (the <Code>h1</Code> stays for screen readers) and the page starts with its content; its actions go to the end of the first section&apos;s title row. A record page or a step of a flow keeps its title, which names the record or the step.</> },
      { rule: "global/explainer-under-title", check: "review", text: <>Don&apos;t put a sentence under every title (page, section, card, table): a title stands alone; one sentence only when the person needs it to act (a deadline, a consequence).</> },
      { rule: "global/action-in-topbar", check: "review", text: <>Don&apos;t put a page action (Pay, Submit, Export) in the Top bar: it belongs to the page, its footer or its table.</> },
      { rule: "global/heading-outline", check: "render", text: <>Don&apos;t give a page two h1s, skip a heading level or leave out the one <Code>&lt;main&gt;</Code>.</> },
      { rule: "global/mixed-card-titles", check: "render", text: <>Don&apos;t mix title styles in one view: card and table titles share one style (<Code>content-bold</Code>: the TableToolbar title and the default CardTitle size; never <Code>size=&quot;lg&quot;</Code> beside a table); your own section headings are highlight-medium.</> },
      { rule: "global/bottom-nav-items", check: "lint", text: <>Don&apos;t give the Bottom navigation more than five items, or items without labels.</> },
    ],
  },
  {
    id: "writing",
    title: "Writing and content",
    rules: [
      { rule: "global/title-case", check: "lint", text: <>Don&apos;t write Title Case or ALL CAPS labels, or &quot;OK&quot;, &quot;Yes&quot;, &quot;Click here&quot; or a lone &quot;Submit&quot;: sentence case and the verb with its object.</> },
      { rule: "global/required-asterisk", check: "lint", text: <>Don&apos;t mark required fields with an asterisk: mark only the optional ones, with &quot;(Optional)&quot;.</> },
      { rule: "global/hard-coded-text", check: "review", text: <>Don&apos;t hard-code words in the component: every label comes from the translation files (Kinyarwanda, English, French).</> },
      { rule: "global/missing-lang", check: "lint", text: <>Don&apos;t leave out <Code>lang</Code>: the page has its language, and a phrase in another language has its own.</> },
      { rule: "global/truncated-label", check: "lint", text: <>Don&apos;t truncate labels or button text (<Code>truncate</Code>, <Code>line-clamp</Code>, <Code>text-ellipsis</Code>): they wrap.</> },
      { rule: "global/text-dates-amounts", check: "review", text: <>Don&apos;t type dates and amounts as text where a component formats them: <Code>date</Code> and <Code>amount</Code> on a DescriptionItem, AmountInput, DatePicker.</> },
      { rule: "global/error-once", check: "review", text: <>Don&apos;t show an error only in a Toast or only in the summary: beside the field and in the ErrorSummary, in the same words.</> },
      { rule: "global/red-for-emphasis", check: "review", text: <>Don&apos;t use red for emphasis, or a destructive Button for Cancel, Close or Sign out.</> },
    ],
  },
  {
    id: "accessibility",
    title: "Accessibility",
    rules: [
      { rule: "global/status-colour-only", check: "lint", text: <>Don&apos;t show a status by colour alone (an empty Badge, a dot, red text): a word, with its icon.</> },
      { rule: "global/no-focus-ring", check: "lint", text: <>Don&apos;t remove the focus ring (<Code>focus:outline-none</Code> with nothing in its place).</> },
      { rule: "global/low-contrast", check: "render", text: <>Don&apos;t pair text and background below 4.5:1, or a control edge below 3:1: use the pairs the token notes list.</> },
      { rule: "global/skip-link", check: "render", text: <>Don&apos;t lose the skip link or make <Code>&lt;main&gt;</Code> unfocusable: the AppShell provides both.</> },
      { rule: "global/small-touch-targets", check: "render", text: <>Don&apos;t use <Code>sm</Code> controls on touch screens: md (40) at least, lg for amounts and phone numbers.</> },
    ],
  },
];

export const GLOBAL_RULE_COUNT = GLOBAL_RULES.reduce((n, g) => n + g.rules.length, 0);
