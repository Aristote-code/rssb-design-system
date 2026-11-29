import type { Metadata } from "next";
import { DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code, P } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { EmployerDashboard } from "./_examples/employer";
import { MemberHome } from "./_examples/member";
import { OfficerOverview } from "./_examples/staff";
import { DashboardCardError, DashboardEmpty, DashboardLoading, DashboardNoAccess, DashboardNoData } from "./_examples/states";

export const metadata: Metadata = { title: "Dashboard" };

const ID = "dashboard";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Dashboard",
  purpose: "The home page of a product: where things stand, the one thing to do now, and the way to the rest.",
  layout: { code: "L6", name: "Dashboard", anchor: "l6-dashboard" },
  examples: [
    {
      id: "employer",
      title: "Employer: dashboard at 1280",
      notes: [
        "The one thing to do now is an Alert above the figures, with its action as a link. Three figures, each leading to its page; then the trend people ask about and the latest declarations with View all.",
      ],
      code: src("employer"),
      render: (
        <ExampleWidth id="employer" width="full">
          <Screen id="dashboard-desktop" variant="employer" current="dashboard">
            <EmployerDashboard />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "member-phone",
      title: "Member: home at 390",
      notes: ["A member's home: the task first, as a Card with the page's one primary Button; two figures; the latest claims. No chart: one number says it."],
      code: src("member"),
      render: (
        <ExampleWidth id="member-phone" width="form">
          <Phone id="dashboard-phone" variant="member" current="home">
            <MemberHome />
          </Phone>
        </ExampleWidth>
      ),
    },
    {
      id: "staff",
      title: "Staff: work overview at 1280",
      notes: ["An officer's dashboard starts with the work waiting for them (a StatCard banner with Open my queue, the page's one primary), then the team's week with each change against last week, the queues as shortcuts and one chart."],
      code: src("staff"),
      render: (
        <ExampleWidth id="staff" width="full">
          <Screen id="dashboard-staff" variant="staff" current="dashboard">
            <OfficerOverview />
          </Screen>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/dashboard-too-many-figures", check: "lint", text: <>Don&apos;t put more than four figures on a member or employer dashboard, or more than six on a staff one: pick the ones people act on.</> },
    { rule: "pattern/dashboard-two-primaries", check: "lint", text: <>Don&apos;t give two things the primary look: one call to action on the whole dashboard; the rest are links, outline or secondary.</> },
    { rule: "pattern/dashboard-chart-for-one-number", check: "review", text: <>Don&apos;t draw a chart where one number says it (a balance, a count of cases): a StatCard.</> },
    { rule: "pattern/dashboard-grid-cols", check: "lint", text: <>Don&apos;t hand-write <Code>grid-cols-4</Code> for figures or cards: a Grid goes to two columns below 1024 and one below 640.</> },
    { rule: "pattern/dashboard-dead-figures", check: "review", text: <>Don&apos;t show a figure people act on without the way to act: its StatCard <Code>action</Code> links to the list or the task (View all, Pay now).</> },
    { rule: "pattern/dashboard-chart-unnamed", check: "lint", text: <>Don&apos;t draw a Chart without its <Code>title</Code> and <Code>summary</Code>: the summary says what the chart shows in one sentence, and the table view stays.</> },
    { rule: "pattern/dashboard-alert-stack", check: "lint", text: <>Don&apos;t stack alerts at the top: one Alert for the most urgent thing to do; the rest go where they belong.</> },
    { rule: "pattern/dashboard-one-for-all", check: "review", text: <>Don&apos;t give every user the same dashboard: members, employers and staff each see their own things (the three variants on this page).</> },
    { rule: "pattern/dashboard-trend-colour-only", check: "lint", text: <>Don&apos;t show a change by colour alone or without a comparison: StatCard <Code>change</Code> with <Code>trend</Code>, <Code>tone</Code> and <Code>changeContext</Code> (&quot;vs last week&quot;).</> },
    { rule: "pattern/dashboard-carousel", check: "review", text: <>Don&apos;t hide what matters in a carousel or behind tabs on the home page: everything important is on screen.</> },
    { rule: "pattern/dashboard-hero-banner", check: "review", text: <>Don&apos;t open with a greeting banner or picture that pushes the work below the fold: the PageHeader, then the task.</> },
    { rule: "pattern/dashboard-mixed-titles", check: "render", text: <>Don&apos;t mix title styles in one view: a CardTitle beside a TableToolbar title (feature-bold) is <Code>size=&quot;lg&quot;</Code> too; your own section headings are highlight-medium.</> },
    { rule: "pattern/dashboard-page-spinner", check: "render", text: <>Don&apos;t load the whole dashboard behind one spinner: each card shows its own Skeleton and fails on its own.</> },
  ],
  dos: [
    "Start with the one thing to do now: an Alert (employer), a task Card (member) or a StatCard banner (staff).",
    "Label each figure with what is counted and when, the unit in the label: \"Contributions due (RWF)\".",
    "Give every figure people act on a link to the list or task behind it.",
    "Show the latest few records (three to five) with View all, not the whole list.",
    "Keep the same order on every visit: task, figures, trend, recent.",
  ],
  extra: [
    {
      id: "variants",
      title: "Member, employer and staff",
      body: (
        <>
          <P>One pattern, three variants by who uses the product (the AppShell variant). Each takes only its own parts.</P>
          <DocTable
            caption="Dashboard variants"
            columns={[{ label: "Variant", width: "16%" }, { label: "The thing to do now", width: "28%" }, { label: "Figures" }, { label: "Below", width: "26%" }]}
            rows={[
              { key: "member", cells: ["Member", "A Card with the task and the page's primary Button.", "Two: savings or contributions, medical cover.", "Latest claims as ListRowCards."] },
              { key: "employer", cells: ["Employer", "An Alert with the declaration or payment due, its action a link.", "Three: employees declared, contributions due, last payment.", "Contributions chart; recent declarations Table."] },
              { key: "staff", cells: ["Staff", "A StatCard banner with the work waiting and Open my queue.", "Up to six: the team's week, each with change and trend.", "Queues as ListRowCards; one chart."] },
            ]}
          />
        </>
      ),
    },
  ],
  anatomy: [
    { part: "PageHeader", what: "\"Dashboard\" or \"Home\" as the h1, one sentence. No actions: the task below carries the one primary." },
    { part: "The thing to do now", what: "One Alert (employer), task Card (member) or StatCard banner (staff). Leave it out when there is nothing to do." },
    { part: "Grid of StatCards", what: "At most four figures for members and employers, at most six for staff, each with its icon, label with unit, value and action or context." },
    { part: "Grid of Cards", what: "A Chart with title and summary, or ListRowCards of shortcuts." },
    { part: "Recent records", what: "A short Table or ListRowCards (three to five rows) with View all." },
  ],
  states: [
    { state: "Loading", what: "Each card shows its own Skeleton in its own shape; what has loaded shows at once.", example: { id: "state-loading", title: "Loading", code: src("states", "DashboardLoading"), render: <ExampleWidth id="state-loading" width="wide"><DashboardLoading /></ExampleWidth> } },
    { state: "Empty", what: "Nothing yet (a new employer): each card keeps its place with an EmptyState sm and its drawing; a whole product with nothing yet is First run.", example: { id: "state-empty", title: "Empty card, with its illustration", code: src("states", "DashboardEmpty"), render: <ExampleWidth id="state-empty" width="form"><DashboardEmpty /></ExampleWidth> } },
    { state: "No results", what: "No data for the period chosen: the Chart's empty state (state empty) in its own frame.", example: { id: "state-no-data", title: "No data for the period", code: src("states", "DashboardNoData"), render: <ExampleWidth id="state-no-data" width="form"><DashboardNoData /></ExampleWidth> } },
    { state: "Error", what: "One card could not load: an EmptyState error in that card with Try again; the rest still works.", example: { id: "state-error", title: "One card could not load", code: src("states", "DashboardCardError"), render: <ExampleWidth id="state-error" width="form"><DashboardCardError /></ExampleWidth> } },
    { state: "Permission denied", what: "A card the person may not see: an EmptyState with NoAccessIllustration saying who can, or leave the card out when the role never sees it.", example: { id: "state-no-access", title: "A part they may not see", code: src("states", "DashboardNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><DashboardNoAccess /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "Figures three or four across; cards two across; Side navigation beside the page." },
    { width: "640 to 1023", what: "Figures two across; cards stack; Side navigation in the drawer or Bottom navigation for members." },
    { width: "Below 640", what: "Everything in one column in the same order: task, figures, trend, recent. The chart keeps its table view." },
  ],
  writing: [
    "The title is \"Dashboard\" for employers and staff, \"Home\" for members: the same word as the navigation item.",
    "Figure labels say what and when, with the unit: \"Decided this week\", \"Contributions due (RWF)\".",
    "The task says what to do and by when: \"November declaration is due in 4 days\".",
    "Chart summaries are one sentence a person would say: \"Contributions grew from 1.9 million to 2.1 million RWF a month\".",
    "Kinyarwanda and French labels run longer: StatCard labels wrap to two lines; never shorten them to fit.",
  ],
  a11y: [
    "Figures are a list (Grid as ul) named \"Your figures\"; each StatCard is one item.",
    "A trend is read as a word (\"up 12 vs last week\"), never colour alone.",
    "Every Chart has a title, a summary and a table view for screen readers.",
    "View all links are named for what they open when several share a screen (\"View all declarations\").",
    "Skeletons are named (\"Loading your figures\") and hidden once the content is in.",
  ],
  prompts: [
    { prompt: "make a nice dashboard for employers", build: "Employer dashboard: Alert with the declaration due, three StatCards with actions, a contributions Chart, recent declarations Table." },
    { prompt: "member dashboard", build: "Member home: task Card with the primary Button, two StatCards, recent claims as ListRowCards; Bottom navigation on phones." },
    { prompt: "staff dashboard / work overview", build: "Staff dashboard: StatCard banner with Open my queue, four figures with trend, queue shortcuts, one Chart." },
    { prompt: "Ejo Heza balance home", build: "Member home with the savings balance as a StatCard and Save now as the task; saving is the payment flow." },
    { prompt: "health facility home page", build: "Employer-style dashboard: claims waiting, paid this month, returned claims, recent claims Table." },
    { prompt: "landing page after sign in", build: "The dashboard of the user's variant. Never a marketing hero." },
  ],
};

export default function DashboardPage() {
  return <PatternDocPage pattern={pattern} />;
}
