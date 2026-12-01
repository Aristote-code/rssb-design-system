# Record detail: rules for agents

A pattern, not a component: everything about one record (a member, an employer, a claim, a case), read first and acted on second. It uses layout **L3 Record detail** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md) (the record header), [Alert](alert.md), [Tabs](tabs.md) or [SectionNav](section-nav.md), [Card](card.md), [DescriptionList](description-list.md), [Timeline](timeline.md), [CommentThread](comment-thread.md) and [DocumentItem](document-item.md). Live page: `/components/record-detail`.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't put more than one status Badge in the header: the record has one status now; its history is a Timeline. | lint | `pattern/record-one-status` |
| Don't hand-build label and value pairs (a raw dl or a div grid of text): use DescriptionList, with dates and amounts through its `date` and `amount` props. | lint | `pattern/record-hand-built-pairs` |
| Don't use the dot on the record's Badge: record pages show the icon (`<Badge showIcon>`), lists show the dot. | lint | `pattern/record-badge-icon` |
| Don't combine Tabs and a SectionNav on one record, or put Tabs inside Tabs: pick one way through the record. | lint | `pattern/record-tabs-and-sections` |
| Don't write dates and amounts as text ("14/03/58", "394654"): the DescriptionList formats them for the language. | review | `pattern/record-raw-values` |
| Don't draw a second side navigation inside the page for the record's views: Tabs or a SectionNav. | review | `pattern/record-second-navigation` |
| Don't put more than two Buttons in the header: the main one last, the rest behind an outline more Button and a Dropdown menu. | lint | `pattern/record-header-actions` |
| Don't list status changes as a table or a row of Badges: what happened, when and by whom is a Timeline. | review | `pattern/record-history-as-table` |
| Don't leave a record without its way back: inside the App shell the Top bar's breadcrumb ("Members › Kamikazi Eliane") is it, with no back link on the page; outside the shell, the back link with the list's name. | render | `pattern/record-no-way-back` |
| Don't turn the record into one big form: it reads first; edits go one card at a time (EditableCard) or in a Drawer form. | review | `pattern/record-all-editable` |
| Don't hide a tab because it is empty: keep it in place with its EmptyState, so the record looks the same every time. | review | `pattern/record-hidden-empty-tab` |
| Don't mix what people wrote into the Timeline: notes are a Comment thread; events are the Timeline. | review | `pattern/record-notes-in-timeline` |

## Do's

- Title the page with the record's name or reference, as stored ("Kamikazi Eliane", "Claim CLM-2026-0142").
- Put the IDs people quote on the phone (RSSB number, National ID) in the header's meta.
- Lead with what the reader must do now (an Alert with its action), then the facts.
- Keep each Card to one subject, titled with a noun.
- Show the same tabs in the same order on every record of a kind.

## Tabs or a section nav

| Use | When | For example |
|---|---|---|
| Tabs | The views are separate and people look at one at a time; each makes sense alone; two to six views. | A member's overview, contributions, payments, notes. |
| SectionNav | One long page read top to bottom or checked section by section; sections refer to each other; printed or reviewed as a whole; three or more sections. | An employer's account during an inspection; a case summary. |
| Neither | Fewer than three sections, or a phone screen: one column of Cards under the header. | A member's claim on a phone. |

## Anatomy

1. **PageHeader** as the record header (the way back is the Top bar's breadcrumb, never a back link as well): the avatar or icon, the name as the `h1`, one Badge `size="md"` with its icon, meta for IDs, at most two actions.
2. **Alert** (optional): what the reader must do now, with its one action.
3. **Tabs or SectionNav**: the record's views or its sections. The PageHeader divider is off above Tabs.
4. **Cards with DescriptionList**: one subject per Card, titled with a noun; two columns of facts from 1024.
5. **Timeline**: what happened to the record.
6. **CommentThread**: what people wrote, internal notes marked.
7. **DocumentItem list**: files on the record.

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton of the header and the first Card, never a spinner over the whole page. |
| Empty | A tab with nothing yet keeps its place and shows an EmptyState `sm` with its drawing. |
| No results | A search inside a tab that matches nothing: `<EmptyState variant="no-results">` under the kept search. |
| Error | One tab or card could not load: `<EmptyState variant="error">` in its place with Try again; the rest still works. |
| Permission denied | A restricted part: an EmptyState with NoAccessIllustration saying who can read it. The whole record not theirs: `<ErrorPage kind="forbidden" inShell>`. |
| Not found | `<ErrorPage kind="not-found" inShell>` with a way to search. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | Side navigation beside the page; DescriptionLists in two columns; Cards two across in a Grid; the SectionNav is a sticky rail. |
| 640 to 1023 | Cards stack; the SectionNav becomes a row above the sections; Tabs scroll sideways. |
| Below 640 | Header actions wrap under the title; DescriptionLists one column; member records drop Tabs for one column of sections. |

## Writing

- The title is the record's name or reference, never "Member details" or "View claim".
- Card titles and labels are short nouns ("Personal details", "Monthly amount").
- Timeline entries say what happened in the past tense ("November pension paid").
- Kinyarwanda and French labels run longer: labels wrap above their values, never truncate.

## Accessibility

- The PageHeader title is the page's one `h1`; Card titles are the next level, in order.
- Tabs: one tab stop, arrow keys move, the count is read with its label.
- The SectionNav marks the section in view and moves focus to the section heading.
- Status is a Badge with a word and an icon, never colour alone.
- The more Button is named for the record ("More actions for Kamikazi Eliane").

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "member profile" | Staff record: header with RSSB number and National ID, Tabs (Overview, Contributions, Payments, Notes), Cards with DescriptionLists, a Timeline. |
| "claim details with timeline" | Record of a claim: header with the status Badge, an Alert when the member must act, DescriptionList, Timeline, documents. |
| "employer account page" | Record with a SectionNav: Company, Contacts, Compliance sections, the problem counted in the error tone. |
| "call-centre case with notes" | Record with Tabs; the Notes tab is a CommentThread with internal notes. Finding the member first is [Lookup](lookup.md). |
| "show one pension application" | Record of the application. To decide on it, use [Review and decide](review-and-decide.md). |
| "health facility profile" | Employer-style record with Tabs (Overview, Claims, Contracts). |

## Good examples

### The record header

```tsx
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function MemberHeader() {
  return (
    <PageHeader
      icon="profile-circle"
      title="Kamikazi Eliane"
      badge={<Badge size="md" variant="success" showIcon>Receiving pension</Badge>}
      meta={["RSSB number 10467015E", "National ID 1 1958 8 0023450 0 22"]}
      actions={<Button variant="outline" leadingIcon="edit">Edit details</Button>}
     
    />
  );
}
```

### Tabs with facts in Cards

```tsx
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function MemberTabs() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Member record">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="payments">Payments</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <Card>
          <CardHeader>
            <CardTitle as="h2">Pension</CardTitle>
          </CardHeader>
          <DescriptionList aria-label="Pension">
            <DescriptionItem label="Monthly amount" amount={394654} />
            <DescriptionItem label="Paid since" date="2023-04-01" />
          </DescriptionList>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
```

### History and notes

```tsx
import { CommentThread, type CommentThreadNote } from "@/components/ui/comment-thread";
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function History({ notes, me, post }: { notes: CommentThreadNote[]; me: string; post: (body: string) => void }) {
  return (
    <>
      <Timeline size="sm" aria-label="Record history">
        <TimelineItem status="complete" title="November pension paid" time="2 Nov 2026" dateTime="2026-11-02" />
      </Timeline>
      <CommentThread label="Notes on Kamikazi Eliane" notes={notes} currentUserId={me} allowInternal onPost={post} />
    </>
  );
}
```

### A tab with nothing yet

```tsx
import { NoClaimsIllustration } from "@/components/illustrations";
import { EmptyState } from "@/components/ui/empty-state";

export function NoClaimsTab() {
  return <EmptyState size="sm" media={<NoClaimsIllustration />} title="No claims yet" description="Claims this member makes appear here, newest first." />;
}
```

## Bad examples, with the fix

### Hand-built facts and two status badges

```tsx bad unknown-prop
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

export function Member() {
  return (
    <>
      <PageHeader title="Kamikazi Eliane" status="active" badge={<><Badge showDot>Active</Badge><Badge>Pensioner</Badge></>} />
      <div className="grid grid-cols-2">
        <span>Date of birth</span>
        <span>14/03/58</span>
      </div>
    </>
  );
}
```

Fix: one Badge `size="md"` with its icon in `badge`; the facts in a DescriptionList with `date` (`pattern/record-one-status`, `pattern/record-badge-icon`, `pattern/record-hand-built-pairs`).

### Tabs inside Tabs (review only)

```tsx bad
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Record() {
  return (
    <Tabs defaultValue="claims">
      <TabsList aria-label="Record">
        <TabsTrigger value="claims">Claims</TabsTrigger>
      </TabsList>
      <TabsContent value="claims">
        <Tabs defaultValue="open">
          <TabsList aria-label="Claims">
            <TabsTrigger value="open">Open</TabsTrigger>
          </TabsList>
        </Tabs>
      </TabsContent>
    </Tabs>
  );
}
```

Fix: one level of Tabs; the open and closed claims are a Status filter in the claims list (`pattern/record-tabs-and-sections`).
