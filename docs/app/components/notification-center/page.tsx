import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { AllRead } from "./_examples/all-read";
import { NoNotifications } from "./_examples/empty";
import { EmployerNotifications } from "./_examples/employer";
import { MemberNotifications } from "./_examples/hero";
import { OfficerNotifications } from "./_examples/mentions";
import { TranslatedNotifications } from "./_examples/translated";

export const metadata: Metadata = { title: "Notification center" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "notification-center", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
}

const ITEM_FIELDS: { name: string; what: string }[] = [
  { name: "id", what: "Unique within the list." },
  { name: "group", what: 'The day heading: "Today", "Yesterday", "25 November". Items of one group sit together.' },
  { name: "title", what: 'What happened in a few words ("Claim CLM-2026-0142 approved"), or who did it.' },
  { name: "body", what: "One sentence more. Optional." },
  { name: "time, dateTime", what: 'When, as people read it ("2 hours ago"), and the machine time for <time>.' },
  { name: "href", what: "The page of the thing it is about: the title becomes a link and the whole row opens it." },
  { name: "unread", what: "Not seen yet: the dot, \"Unread\" in the link's name, and listed under Unread." },
  { name: "mention", what: "Listed under Mentions when showMentions is set." },
  { name: "avatar | icon, tone", what: "A person (Avatar sm) or the system and organisations (FeaturedIcon sm)." },
];

function ItemFields() {
  return (
    <DocTable
      caption="NotificationItem fields"
      columns={[
        { label: "Field", width: "28%" },
        { label: "What it is", width: "72%" },
      ]}
      rows={ITEM_FIELDS.map((f) => ({ key: f.name, cells: [<Chip key="n">{f.name}</Chip>, <CellText key="w">{f.what}</CellText>] }))}
    />
  );
}

const usageCode = `import { NoNotificationsIllustration } from "@/components/illustrations/no-notifications";
import { NotificationCenter } from "@/components/ui/notification-center";
import { TopBar } from "@/components/ui/top-bar";
import { useNotifications } from "@/lib/notifications";

export function ClaimsTopBar() {
  const { items, markRead, markAllRead } = useNotifications();
  return (
    <TopBar title="Claims">
      <NotificationCenter
        items={items}
        onItemSelect={(n) => markRead(n.id)}
        onMarkAllRead={markAllRead}
        viewAllHref="/notifications"
        emptyMedia={<NoNotificationsIllustration />}
      />
    </TopBar>
  );
}`;

export default function NotificationCenterPage() {
  const examples: ComponentExample[] = [
    {
      id: "employer",
      title: "Employer",
      notes: ["System events take a FeaturedIcon in the tone of what happened: warning for a deadline, success for a payment."],
      code: source("employer"),
      render: (
        <ExampleWidth id="employer">
          <EmployerNotifications />
        </ExampleWidth>
      ),
    },
    {
      id: "mentions",
      title: "Claims officer with mentions",
      notes: [
        "showMentions adds a Mentions tab for staff who are mentioned on cases. People take their Avatar.",
        "What a person wrote is quoted in a quiet box under the line (quote), and a notification can carry one next step of its own (action), a link reachable by Tab on its own. The panel opens on a press or Enter on the bell, never on hover alone.",
      ],
      code: source("mentions"),
      render: (
        <ExampleWidth id="mentions">
          <OfficerNotifications />
        </ExampleWidth>
      ),
    },
    {
      id: "empty",
      title: "Empty",
      notes: ["No notifications: the RSSB illustration with one line on what will show here. The bell has no dot."],
      code: source("empty"),
      render: (
        <ExampleWidth id="empty">
          <NoNotifications />
        </ExampleWidth>
      ),
    },
    {
      id: "all-read",
      title: "Everything read",
      notes: ["The Unread tab says the person is caught up; Mark all as read is gone until something new arrives."],
      code: source("all-read"),
      render: (
        <ExampleWidth id="all-read">
          <AllRead />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda and French",
      notes: ["Every word comes from text. Long tab labels and titles wrap; the panel keeps its width."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <TranslatedNotifications />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="notification-center"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="wide">
            <MemberNotifications />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/claims-top-bar.tsx",
        code: usageCode,
        intro: "Use the Notification center in the Top bar for the person's recent notifications: decisions on their claims, deadlines, payments, mentions. On a phone it opens as a bottom sheet.",
        guidance: [
          "Each notification links to the thing it is about. The panel holds the recent ones; the full list is on the page at viewAllHref.",
          "Newest first, grouped by day. Mark a notification as read when it is opened (onItemSelect).",
          "An Avatar when a person did it, a FeaturedIcon when the system or an organisation did.",
          "The result of what the person just did is a Toast; something about the whole service is an Alert banner.",
        ],
      }}
      examples={examples}
      api={<ItemFields />}
    />
  );
}
