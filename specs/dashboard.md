# Dashboard: rules for agents

A pattern, not a component: the home page of a product (where things stand, the one thing to do now, and the way to the rest), in three variants for members, employers and staff. It uses layout **L6 Dashboard** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [Alert](alert.md), [Card](card.md), [StatCard](stat-card.md) in a [Grid](grid.md), [Chart](chart.md), [ListRowCard](list-row-card.md) and a short [Table](table.md). Live page: `/components/dashboard`.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't put more than four figures on a member or employer dashboard, or more than six on a staff one: pick the ones people act on. | lint | `pattern/dashboard-too-many-figures` |
| Don't give two things the primary look: one call to action on the whole dashboard; the rest are links, outline or secondary. | lint | `pattern/dashboard-two-primaries` |
| Don't draw a chart where one number says it (a balance, a count of cases): a StatCard. | review | `pattern/dashboard-chart-for-one-number` |
| Don't hand-write `grid-cols-4` for figures or cards: a Grid goes to two columns below 1024 and one below 640. | lint | `pattern/dashboard-grid-cols` |
| Don't show a figure people act on without the way to act: its StatCard `action` links to the list or the task (View all, Pay now). | review | `pattern/dashboard-dead-figures` |
| Don't draw a Chart without its `title` and `summary`: the summary says what the chart shows in one sentence, and the table view stays. | lint | `pattern/dashboard-chart-unnamed` |
| Don't stack alerts at the top: one Alert for the most urgent thing to do; the rest go where they belong. | lint | `pattern/dashboard-alert-stack` |
| Don't give every user the same dashboard: members, employers and staff each see their own things (the three variants). | review | `pattern/dashboard-one-for-all` |
| Don't show a change by colour alone or without a comparison: StatCard `change` with `trend`, `tone` and its context ("vs last week"). | lint | `pattern/dashboard-trend-colour-only` |
| Don't hide what matters in a carousel or behind tabs on the home page: everything important is on screen. | review | `pattern/dashboard-carousel` |
| Don't open with a greeting banner or picture that pushes the work below the fold: the task comes first. | review | `pattern/dashboard-hero-banner` |
| Don't mix title styles in one view: a CardTitle beside a TableToolbar title (feature-bold) is `size="lg"` too; your own section headings are highlight-medium. | render | `pattern/dashboard-mixed-titles` |
| Don't load the whole dashboard behind one spinner: each card shows its own Skeleton and fails on its own. | render | `pattern/dashboard-page-spinner` |

## Do's

- Home and dashboard pages: the title is for screen readers only (`<PageHeader title="Dashboard" hideTitle />`); the first thing under the Top bar is the one thing to do now.
- Start with the one thing to do now: an Alert (employer), a task Card (member) or a StatCard banner (staff).
- Label each figure with what is counted and when, the unit in the label ("Contributions due (RWF)").
- Give every figure people act on a link to the list or task behind it.
- Show the latest few records (three to five) with View all, not the whole list.
- Keep the same order on every visit: task, figures, trend, recent.

## Member, employer and staff

| Variant | The thing to do now | Figures | Below |
|---|---|---|---|
| Member | A Card with the task and the page's primary Button. | Two: savings or contributions, medical cover. | Latest claims as ListRowCards. |
| Employer | An Alert with the declaration or payment due, its action a link. | Three: employees declared, contributions due, last payment. | Contributions chart; recent declarations Table. |
| Staff | A StatCard banner with the work waiting and Open my queue. | Up to six: the team's week, each with change and trend. | Queues as ListRowCards; one chart. |

## Anatomy

1. **PageHeader**: "Dashboard" or "Home" as the `h1` for screen readers only (`<PageHeader title="Dashboard" hideTitle />`): the side menu's selected item already says where the person is, so the page starts with its task right under the Top bar. No sentence, no actions (the task below carries the one primary).
2. **The thing to do now**: one Alert, task Card or StatCard banner. Left out when there is nothing to do.
3. **Grid of StatCards**: at most four figures for members and employers, at most six for staff, each with its icon, label with unit, value and action or context.
4. **Grid of Cards**: a Chart with title and summary, or ListRowCards of shortcuts.
5. **Recent records**: a short Table or ListRowCards (three to five rows) with View all. A Table's View all goes in its TableToolbar; it needs no Pagination (`pattern/list-no-pagination` passes a dashboard table of up to five rows with View all in its toolbar).

## States

| State | What the screen shows |
|---|---|
| Loading | Each card shows its own Skeleton in its own shape; what has loaded shows at once. |
| Empty | Nothing yet: each card keeps its place with an EmptyState `sm` and its drawing (NoContributionsIllustration). A whole product with nothing yet is [First run](first-run.md). |
| No results | No data for the period chosen: the Chart's own empty state (`<Chart state="empty">`). |
| Error | One card could not load: `<EmptyState variant="error">` in that card with Try again; the rest still works. |
| Permission denied | A card the person may not see: an EmptyState with NoAccessIllustration saying who can, or leave the card out when the role never sees it. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | Figures three or four across; cards two across; Side navigation beside the page. |
| 640 to 1023 | Figures two across; cards stack; Side navigation in the drawer, or Bottom navigation for members. |
| Below 640 | One column in the same order: task, figures, trend, recent. The chart keeps its table view. |

## Writing

- The title is "Dashboard" for employers and staff, "Home" for members: the same word as the navigation item.
- Figure labels say what and when, with the unit ("Decided this week", "Contributions due (RWF)").
- The task says what to do and by when ("November declaration is due in 4 days").
- Chart summaries are one sentence a person would say.
- Kinyarwanda and French labels run longer: StatCard labels wrap to two lines; never shorten them to fit.

## Accessibility

- Figures are a list (`<Grid as="ul">`) with a name; each StatCard is one item.
- A trend is read as a word ("up 12 vs last week"), never colour alone.
- Every Chart has a title, a summary and a table view.
- View all links are named for what they open when several share a screen.
- Skeletons are named ("Loading your figures").

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "make a nice dashboard for employers" | Employer dashboard: Alert with the declaration due, three StatCards with actions, a contributions Chart, recent declarations Table. |
| "member dashboard" | Member home: task Card with the primary Button, two StatCards, recent claims as ListRowCards; Bottom navigation on phones. |
| "staff dashboard / work overview" | Staff dashboard: StatCard banner with Open my queue, four figures with trend, queue shortcuts, one Chart. |
| "Ejo Heza balance home" | Member home with the savings balance as a StatCard and Save now as the task; saving is the payment flow. |
| "health facility home page" | Employer-style dashboard: claims waiting, paid this month, returned claims, recent claims Table. |
| "landing page after sign in" | The dashboard of the user's variant. Never a marketing hero. |

## Good examples

### Employer: the task and the figures

```tsx
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Grid } from "@/components/ui/grid";
import { Link } from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";

export function EmployerDashboard() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader title="Dashboard" description="What your company owes, has paid and must send next." />
      <Alert variant="warning" title="November declaration is due in 4 days" actions={<Button size="sm" variant="link" trailingIcon="arrow-right">Start declaration</Button>}>
        Declare your employees&apos; salaries by 15 December 2026 to avoid a penalty.
      </Alert>
      <Grid as="ul" columns={3} aria-label="Your figures">
        <li className="grid">
          <StatCard icon="wallet-money" label="Contributions due (RWF)" value="2,184,000" changeContext="By 15 December 2026" action={<Link href="/payments" variant="standalone" size="sm">Pay now</Link>} />
        </li>
      </Grid>
    </div>
  );
}
```

### Staff: the work waiting

```tsx
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";

export function WorkWaiting() {
  return <StatCard variant="banner" icon="task-square" label="Cases waiting for you" value="14" description="4 are older than 10 days. Start with the oldest." action={<Button trailingIcon="arrow-right">Open my queue</Button>} />;
}
```

### A figure with its trend

```tsx
import { StatCard } from "@/components/ui/stat-card";

export function DecidedThisWeek() {
  return <StatCard icon="tick-circle" label="Decided this week" value="71" change="5" trend="up" tone="positive" changeContext="vs last week" />;
}
```

### A card that could not load

```tsx
import { CouldNotLoadIllustration } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export function DeclarationsError() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Recent declarations</CardTitle>
      </CardHeader>
      <EmptyState size="sm" variant="error" media={<CouldNotLoadIllustration />} title="Declarations could not load" description="Your figures above are up to date. Try again in a moment." actions={<Button variant="secondary" leadingIcon="refresh">Try again</Button>} />
    </Card>
  );
}
```

## Bad examples, with the fix

### Six figures in a hand-made grid, two primaries

```tsx bad unknown-class
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";

export function Home() {
  return (
    <div className="grid grid-cols-6 gap-5">
      <StatCard label="Employees" value="24" />
      <StatCard label="Due" value="2,184,000" />
      <Button>Declare</Button>
      <Button>Pay</Button>
    </div>
  );
}
```

Fix: a Grid of at most four StatCards (the unit in each label), and one primary action on the page (`pattern/dashboard-grid-cols`, `pattern/dashboard-too-many-figures`, `pattern/dashboard-two-primaries`).

### A chart for one number (review only)

```tsx bad
import { Chart } from "@/components/ui/chart";

export function Balance() {
  return <Chart variant="donut" title="Balance" summary="Your balance is 1,284,000 RWF." series={[{ key: "b", label: "Balance" }]} data={[{ label: "Balance", values: { b: 1284000 } }]} />;
}
```

Fix: `<StatCard icon="wallet-money" label="Pension savings (RWF)" value="1,284,000" />` (`pattern/dashboard-chart-for-one-number`).
