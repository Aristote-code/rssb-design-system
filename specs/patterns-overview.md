# Patterns overview and rules: rules for agents

Not a component: the rulebook every RSSB screen shares. Every screen is one pattern built from one of the twelve layouts in [Page layouts](../docs/app/components/page-layouts/page.tsx), inside the [App shell](app-shell.md). Read this first, then find the request in the [Prompt to layout guide](prompt-to-layout.md), then read that pattern's own `.md`. Live page: `/components/patterns-overview`; how each rule is checked: `/components/rule-enforcement`.

## One screen, one layout

**The one-layout rule.** A screen uses exactly one of the layouts L1 to L12 and follows one pattern on top of it. Never mix two layouts on one screen, never invent a thirteenth. A request that fits nothing gets the closest pattern and an `RSSB-GAP` marker where it does not fit.

- Start from what the person does on the screen, not from what the request calls it: "a nice dashboard" for approving payments is Review and decide, not a Dashboard.
- Find the request in the Prompt to layout guide; it names the layout, the pattern and the components.
- Build only from the components the pattern lists, in its order, and follow the pattern's own Don'ts as well as the ones below.
- Check the screen: How rules are enforced says which rules run where.

## Choose a pattern

Read the left column as "the person wants to…". The first row that fits is the pattern.

| The person wants to | Pattern | Layout |
|---|---|---|
| Find one of many things, work through a queue | [List page](list-page.md) | L2 |
| Work through a queue without leaving it | [Master-detail queue](master-detail.md) | L2 |
| Read numbers over a period, export, print | [Statements and reports](statements.md) | L2 |
| Look at one record | [Record detail](record-detail.md) | L3 |
| Help a caller: find them, read, log a note | [Support record](support-record.md) | L3 |
| Decide on a case, approve, review documents | [Review and decide](review-and-decide.md) | L4 |
| Compare versions and settle which is right | [Reconciliation](reconciliation.md) | L4 |
| Enter information in steps | [Form wizard](form-wizard.md) | L5 |
| Enter a long form in sections, saved as you go | [Long form](long-form.md) | L5 |
| Finish tasks in any order, then send | [Task list hub](task-list-hub.md) | L5 |
| Do one thing with one button | [Single-task flow](single-task.md) | L5 |
| Book a time | [Appointment booking](appointment-booking.md) | L5 |
| Pay | [Payment flow](payment-flow.md) | L5 |
| Declare a month from a file | [Monthly declaration](monthly-declaration.md) | L5 |
| Check one person or number | [Lookup and confirm](lookup.md) | L1 content |
| See where things stand, the one thing to do now | [Dashboard](dashboard.md) | L6 |
| Change preferences, consents, accounts | [Settings](settings.md) | L7 |
| Nothing here yet | [First run and empty](first-run.md) | L8 |
| Sign in, reset a password, verify a code | [Sign-in pages](auth-layout.md) | L9 |
| A page that cannot show | [Error pages](error-page.md) | L10 |
| A document to keep or print | [Print layout](print-document.md) | L11 |
| After sending something that matters | [Confirmation](confirmation.md) | L12 |

## Don'ts for every screen

51 rules (33 lint, 6 render, 12 review) that apply to every screen, on top of each pattern's own. `lint` is caught in the source, `render` in a browser, `review` by a person or agent reading the screen. A rule id without a slash runs today in `npm run lint:usage`; the `global/` rules are the checker's.

| Don't | Caught by | Rule |
|---|---|---|
| Don't write a hex code, an rgb or hsl colour function or a named colour anywhere: a semantic token class (`bg-surface`, `text-secondary`). | lint | `colour-literal` |
| Don't write raw pixels or arbitrary values (`p-[12px]`, `w-[120px]`): the spacing scale (`p-12`). | lint | `arbitrary-length` |
| Don't use Tailwind's own palette, spacing or weights (`bg-white`, `p-6`, `font-bold`): only RSSB preset classes exist. | lint | `unknown-class` |
| Don't use primitive colours (primary-600, neutral-500) in product code: the semantic token that names the role. | lint | `primitive-colour` |
| Don't copy the docs site's own classes or variables (`text-text-muted`, `--color-*`): they are not part of the system. | lint | `chrome-class` |
| Don't restyle a component through `className` (colour, height, padding, radius, font): className is for layout only. | lint | `global/restyle-component` |
| Don't write a `box-shadow` or a shadow class other than `shadow-subtle` and `shadow-float`. | lint | `global/custom-shadow` |
| Don't write a z-index number: `z-sticky`, `z-overlay`, `z-popover`, `z-toast`. | lint | `global/z-index-number` |
| Don't use `xl:` or `2xl:`: the system has three breakpoints, `sm`, `md` and `lg`. | lint | `global/xl-breakpoint` |

| Don't | Caught by | Rule |
|---|---|---|
| Don't write a raw `<button>`, `<input>`, `<select>` or `<table>` where a component exists. | lint | `raw-element` |
| Don't pass a prop a component does not have (props from another library, a made-up `color`). | lint | `unknown-prop` |
| Don't pass a value a prop does not allow (a "danger" variant, an "xl" size). | lint | `unknown-value` |
| Don't put `onClick` on a `div` or `span`: a Button for an action, a Link for a place. | lint | `global/clickable-div` |
| Don't put two primary Buttons in one view: one main action; the rest are outline, secondary or links. | lint | `global/two-primaries` |
| Don't disable a submit Button to say something is missing: it works and shows the errors. The one exception is a work-gated Approve, with its reason beside it. | lint | `global/disabled-submit` |
| Don't put a long or multi-step form in a Modal: a page, a Form or wizard, or a Drawer for a short side task. | review | `global/modal-long-form` |
| Don't open a Modal on a Drawer, a Drawer on a Drawer or a Modal on a Modal: close one first, or replace its content. | render | `global/stacked-overlays` |
| Don't ship a Table without its empty, no-results and loading states, or a long one without Pagination. | review | `global/table-no-states` |
| Don't draw an EmptyState without an illustration from the RSSB set when one fits. | review | `global/empty-no-illustration` |

| Don't | Caught by | Rule |
|---|---|---|
| Don't import icons from another library: every icon is `<Icon name="…" />` from the RSSB set. | lint | `icon-import` |
| Don't draw a raw `<svg>` or a text glyph as an icon: report a missing icon instead. | lint | `raw-svg` |
| Don't leave an icon-only control without `aria-label`. | lint | `button-icon-only-label` |
| Don't put a bulk (two-tone) icon inside a control: controls use linear icons. | lint | `icon-bulk-in-control` |
| Don't use a bold icon as a control's resting look: bold marks a selected or active state. | lint | `icon-bold-in-control` |

| Don't | Caught by | Rule |
|---|---|---|
| Don't invent a layout or build a screen outside the AppShell: every screen is one of L1 to L12; when none fits, the closest and an `RSSB-GAP` marker. | lint | `global/new-layout` |
| Don't add a second side navigation or a hamburger of your own in the Top bar: the AppShell has the one navigation. | lint | `global/second-navigation` |
| Don't draw a side menu without the RSSB logo: every `SideNavigationHeader` takes `logo={<img src="/rssb-logo.svg" alt="" />}`, then the product's name and the organisation or role. | lint | `side-nav-logo` |
| Don't draw the side menu as a card floating in the window (a margin, a border, a radius around it), or a filled brand bar across the top: the AppShell puts the menu flush to the window's start edge, top to bottom, on one tinted canvas with the Top bar's strip, and the page is the white panel set into it. | review | `global/floating-side-menu` |
| Don't put a surface with an edge inside another (an outline Card, a ListRowCard or a Table inside an outline Card): inside a card, items are fill tiles (`<Card variant="subtle">`) or plain rows divided by hairlines; figure tiles are fills. | lint | `global/box-in-box` |
| Don't put lines between the parts of a page (under the Top bar, under the PageHeader, between sections): space separates them. Lines are for rows of data and the edges of cards and fields. | review | `global/rules-between-parts` |
| Don't show a big title that repeats the menu item: the Top bar's breadcrumb says where you are and is the page's one way back (never a back link and a breadcrumb on the same screen), so on every page reached from the side menu the PageHeader is `<PageHeader title="…" hideTitle />` (the `h1` stays for screen readers) and the page starts with its content; its actions go to the end of the first section's title row. A record page or a step of a flow keeps its title, which names the record or the step. | review | `global/repeated-page-title` |
| Don't put a sentence under every title (page, section, card, table): a title stands alone; one sentence only when the person needs it to act (a deadline, a consequence). | review | `global/explainer-under-title` |
| Don't put a page action (Pay, Submit, Export) in the Top bar: it belongs to the page, its footer or its table. | review | `global/action-in-topbar` |
| Don't give a page two h1s, skip a heading level or leave out the one `<main>`. | render | `global/heading-outline` |
| Don't mix title styles in one view: card and table titles share one style (`content-bold`: the TableToolbar title and the default CardTitle size; never `size="lg"` beside a table); your own section headings are highlight-medium. | render | `global/mixed-card-titles` |
| Don't give the Bottom navigation more than five items, or items without labels. | lint | `global/bottom-nav-items` |

| Don't | Caught by | Rule |
|---|---|---|
| Don't write Title Case or ALL CAPS labels, or "OK", "Yes", "Click here" or a lone "Submit": sentence case and the verb with its object. | lint | `global/title-case` |
| Don't mark required fields with an asterisk: mark only the optional ones, with "(Optional)". | lint | `global/required-asterisk` |
| Don't hard-code words in the component: every label comes from the translation files (Kinyarwanda, English, French). | review | `global/hard-coded-text` |
| Don't leave out `lang`: the page has its language, and a phrase in another language has its own. | lint | `global/missing-lang` |
| Don't truncate labels or button text (truncate, line-clamp, text-ellipsis): they wrap. | lint | `global/truncated-label` |
| Don't type dates and amounts as text where a component formats them: `date` and `amount` on a DescriptionItem, AmountInput, DatePicker. | review | `global/text-dates-amounts` |
| Don't show an error only in a Toast or only in the summary: beside the field and in the ErrorSummary, in the same words. | review | `global/error-once` |
| Don't use red for emphasis, or a destructive Button for Cancel, Close or Sign out. | review | `global/red-for-emphasis` |

| Don't | Caught by | Rule |
|---|---|---|
| Don't show a status by colour alone (an empty Badge, a dot, red text): a word, with its icon. | lint | `global/status-colour-only` |
| Don't put two gradient surfaces in the content panel, or two promo cards in the side menu: one gradient surface in the content (a MemberSummary, a promo banner, a landing page's intro), and the side menu's one promo card beside it. | lint | `global/two-gradients` |
| Don't celebrate routine success (a file downloaded, details saved or updated): `celebrate` and its confetti are for a milestone the person worked for (an application sent, a registration finished). | lint | `global/routine-celebrate` |
| Don't remove the focus ring (`focus:outline-none` with nothing in its place). | lint | `global/no-focus-ring` |
| Don't pair text and background below 4.5:1, or a control edge below 3:1: use the pairs the token notes list. | render | `global/low-contrast` |
| Don't lose the skip link or make `<main>` unfocusable: the AppShell provides both. | render | `global/skip-link` |
| Don't use `sm` controls on touch screens: md (40) at least, lg for amounts and phone numbers. | render | `global/small-touch-targets` |

## When nothing fits: RSSB-GAP

The system never grows inside a product. When a screen needs something the system does not have:

1. Use the closest pattern and layout, and the closest existing component or value that is correct.
2. Leave a marker where the gap is: `{/* RSSB-GAP: <what is missing> */}` in JSX, `/* RSSB-GAP: … */` in CSS.
3. Report it, one line per gap, the parts joined by "·": `component|token|variant|prop|layout`, the name you needed, where (`file:line`), what you used instead, and why nothing existing fits.

Never style a raw element to look like a missing component, never invent a token, prop, value or layout. The design-system owner decides what is added.

## Good examples

### A page is its pattern's content

```tsx
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

export default function ClaimPage() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader title="Maternity leave" badge={<Badge size="md" variant="warning" showIcon>Changes requested</Badge>} meta={["CLM-2026-0142"]} />
    </div>
  );
}
```

The AppShell is in the product's layout, once; each page returns only its pattern's parts. A page about one record keeps its visible title: it names the record.

### A page from the menu starts with its content

```tsx
import { Grid } from "@/components/ui/grid";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" hideTitle />
      <Grid as="ul" columns={3} aria-label="Your figures">
        <li className="grid"><StatCard icon="document-text" label="Applications to review" value="54" /></li>
      </Grid>
    </>
  );
}
```

The side menu's selected item already says "Dashboard": the title is the page's `h1` for screen readers only, and the first thing under the Top bar is the content.

### Fills inside a card, one edge outside

```tsx
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function Queues() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Queues</CardTitle>
      </CardHeader>
      <Card variant="subtle" padding="md">
        <CardHeader>
          <CardTitle href="/queues/overdue">Overdue</CardTitle>
          <CardDescription>2 cases past their target date</CardDescription>
        </CardHeader>
      </Card>
    </Card>
  );
}
```

The page-level card keeps its hairline edge; what it holds is a fill tile, never another edged box.

### Status is a word with its icon

```tsx
import { Badge } from "@/components/ui/badge";

export function Paid() {
  return <Badge variant="success" showIcon>Paid</Badge>;
}
```

### One main action, the rest outline

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <ActionFooter position="sticky">
      <Button type="button" variant="outline">Cancel</Button>
      <Button type="submit">Send claim</Button>
    </ActionFooter>
  );
}
```

### A gap, marked and reported

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function Balance() {
  return (
    <DescriptionList aria-label="Savings">
      <DescriptionItem label="Savings" amount={1284000} />
      {/* RSSB-GAP: component · savings goal meter · used a DescriptionItem · no component shows progress toward an amount */}
    </DescriptionList>
  );
}
```

## Bad examples, with the fix

### A hand-made look with literals and a raw button

```tsx bad colour-literal raw-element
export function Wrong() {
  return (
    <div style={{ background: "#ffffff" }}>
      <button>SUBMIT</button>
    </div>
  );
}
```

Fix: a semantic token class, the Button component, and the verb with its object in sentence case (`colour-literal`, `raw-element`, `global/title-case`).

### Two primary Buttons and a Modal opened on a Drawer (the checker's rules)

```tsx bad
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Modal, ModalContent } from "@/components/ui/modal";

export function Stacked() {
  return (
    <Drawer open>
      <DrawerContent>
        <Button>Save</Button>
        <Button>Approve</Button>
        <Modal open>
          <ModalContent />
        </Modal>
      </DrawerContent>
    </Drawer>
  );
}
```

Fix: one primary per view, and close the Drawer before the Modal opens (`global/two-primaries`, `global/stacked-overlays`).

### A box in a box (the checker's rule)

```tsx bad
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function Queues() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Queues</CardTitle>
      </CardHeader>
      <ListRowCardGroup aria-label="Queues">
        <ListRowCard href="/queues/overdue" icon="clock" title="Overdue" description="2 cases past their target date" />
      </ListRowCardGroup>
    </Card>
  );
}
```

Fix: the rows inside the card become fill tiles, `<Card variant="subtle" padding="md">` with a link title (`global/box-in-box`).
