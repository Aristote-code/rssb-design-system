# Page header: rules for agents

Facts (props, values, tokens) are in [page-header.spec.json](page-header.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/page-header.tsx` to `components/ui/page-header.tsx` unchanged, with `link.tsx`, `icon.tsx` and `icon-data.ts` beside it, then:

```tsx
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function ApplicationsHeader() {
  return (
    <PageHeader
      title="Pension applications"
      actions={<Button leadingIcon="add">New application</Button>}
    />
  );
}
```

## Rules

1. **One per screen, first in the App shell's main region.** Its title is the page's one `h1`, in the same words as the navigation item that opened it; the TopBar above it carries no title. Use `titleAs="h2"` only when the header tops a tab panel, drawer or section, so the page keeps one `h1`.
2. **Title:** the page's name or, on a record page, the record's name ("Kamikazi Eliane", "Claim CLM-2026-0142"). Sentence case. It is drawn in `feature-bold` when it shows; never restyle it.
0. **No big title that repeats the menu item.** The Top bar's breadcrumb says where you are; the page does not repeat it in a big title. On every page reached from the side menu (a dashboard or home, a list or queue, settings, payments, statements, reports) set `hideTitle`: the title stays the page's `h1` for screen readers and the outline, visually hidden, and the page starts with its content right under the Top bar, because the menu's selected item already says where the person is. The page's actions move to the end of its first section's title row (on a list page, the TableToolbar: title and count, search, filters, then the one filled button last). A page about one record or a step of a flow keeps its visible title, because the menu cannot say which record or step it is: the record's name with its status, meta and actions (and the back link), or the step's title, on one line with its actions. An [error page](error-page.md) inside the App shell keeps its visible title too: an error's title is the message, not a repeated menu label.
3. **A title stands alone.** Leave `description` out by default: the title and the navigation item already say what the page is. Add one sentence only when the person needs it to act (a deadline, a consequence: "Declare by the 15th of the next month"). The same goes for section, card and table titles under it. Status goes in `badge`, facts in `meta`, never in the description.
4. **Actions:** the page's own, at most two Buttons, the main one last and at most one `primary` on the page. More actions go in a Dropdown menu behind an outline icon Button placed before the main action. Row actions stay in their table row.
5. **Way back: inside the App shell the breadcrumb is the way back; no back link.** A page that shows this title sets the trail's `parentsOnly`, so the trail ends at the parent and never repeats the title. The Top bar's breadcrumb names the parent (from 1024 as a link in the trail, below as its short form, one back link), so a page in the shell never sets `backHref`, `onBack` or `breadcrumbs`. Outside the shell (a public page, a flow with no menu): `backHref` + `backLabel` (the parent page's name) one level down, `breadcrumbs` two or more levels down. Never both; none on a top-level page.
6. **Record header:** `avatar` (the Avatar at its xl size, decorative) for a person or an organisation, or `icon` (an RSSB icon name, drawn bulk on a 64 round holder) for a claim, an application or a case; `badge` (one Badge `size="md"` with `showIcon`: a case status takes its variant from the Badge's badgeStatusVariants map; the dot is for lists and tables, the icon for record pages and headers); and `meta` (an array of short facts: the IDs first, "RSSB number 10467015E", "National ID 1 1995 8 0023450 0 22"). Use them only on a page about one record.
7. **No line under the header.** `divider` is off by default: space, not rules, separates the header from the page. Turn it on only for the rare page that needs it; never above Tabs, whose own line is then the only one. Lines are for rows of data and the edges of cards and fields.
8. **Never restyle or fix the width.** `className` is for layout only (margin, grid placement). Every word comes from the translation files and wraps.
9. **Back link kinds:** `backHref` for a link (with `backAs` for a router link); `onBack` alone for a step back without an address, drawn as a button. Name the place it goes back to.
10. **The intro of a landing page:** a page that opens a group of services ("Apply for services", "Pension services") may start with `illustration`: an RSSB illustration from the set (never a stock photo) at the end of the row, the title, one sentence in `description` that says what the page is for, and at most one action in `actions`, which then sits 16 under the sentence. It is not tinted: plain on the page, the illustration carries the colour, so it never competes with the page's one gradient surface (a [MemberSummary](member-summary.md), a [PromoCard](promo-card.md) banner) or a StatCard banner. The PageHeader never takes a gradient: the member portal's blue "Apply for services" banner is not part of the system (its gradient was not adopted); an intro that needs colour uses the illustration, or a [PromoCard](promo-card.md) banner on the brand gradient when it promotes one thing with one action. Below 640 the illustration is left out. Only on such a landing page: never on a list, a record, a step of a flow or a dashboard, and never with `avatar`, `icon`, `badge`, `meta` or `hideTitle`.

## Good examples

### The intro of a landing page that opens a group of services

```tsx
import { NoClaimsIllustration } from "@/components/illustrations/no-claims";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function PensionServices() {
  return (
    <PageHeader
      title="Pension services"
      description="Apply for your pension, ask for your contributions back or send your life certificate."
      illustration={<NoClaimsIllustration />}
      actions={
        <Button asChild>
          <a href="/pension/apply">Apply for your pension</a>
        </Button>
      }
    />
  );
}
```

### A page reached from the menu: the title for screen readers only

```tsx
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SearchField } from "@/components/ui/search-field";
import { Table, TableBody, TableCaption } from "@/components/ui/table";
import { TableToolbar, TableToolbarActions } from "@/components/ui/table-toolbar";

export function ApplicationsPage() {
  return (
    <>
      <PageHeader title="Pension applications" hideTitle />
      <Table
        toolbar={
          <TableToolbar label="Pension applications" title="Applications" count="128 applications">
            <SearchField size="sm" landmark={false} label="Search applications" placeholder="Application, name or RSSB number" />
            <TableToolbarActions>
              <Button size="sm" leadingIcon="add">New application</Button>
            </TableToolbarActions>
          </TableToolbar>
        }
      >
        <TableCaption visuallyHidden>Pension applications, newest first</TableCaption>
        <TableBody />
      </Table>
    </>
  );
}
```

### A list page

```tsx
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function DeclarationsHeader() {
  return (
    <PageHeader
      title="Monthly declarations"
      description="Declare your employees' salaries and pay contributions by the 15th of the next month."
      actions={
        <>
          <Button variant="outline">Upload a file</Button>
          <Button>Declare November</Button>
        </>
      }
    />
  );
}
```

### A form one level down, with a back link

```tsx
import { PageHeader } from "@/components/ui/page-header";

export function ApplyForPensionHeader() {
  return <PageHeader backHref="/applications" backLabel="Applications" title="Apply for pension" />;
}
```

### A deeper page, with breadcrumbs

```tsx
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";

export function AttachmentsHeader() {
  return (
    <PageHeader
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbItem href="/claims">Claims</BreadcrumbItem>
          <BreadcrumbItem href="/claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
          <BreadcrumbItem>Attachments</BreadcrumbItem>
        </Breadcrumbs>
      }
      title="Attachments"
    />
  );
}
```

### A record header for a member

```tsx
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function MemberHeader() {
  return (
    <PageHeader
      avatar={<Avatar size="xl" name="Kamikazi Eliane" decorative />}
      title="Kamikazi Eliane"
      badge={<Badge size="md">Deceased</Badge>}
      meta={["RSSB number 10467015E", "Old-age pension"]}
      actions={<Button variant="outline" leadingIcon="user-edit">Update profile</Button>}
    />
  );
}
```

### A record header for a case under review

```tsx
import { Badge, badgeStatusVariants } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function CaseReviewHeader() {
  return (
    <PageHeader
      backHref="/claims"
      backLabel="Claims queue"
      icon="health"
      title="Occupational hazard claim"
      badge={
        <Badge size="md" variant={badgeStatusVariants["in-review"]} showIcon>
          In review
        </Badge>
      }
      meta={["Case ID OH260600011", "Niyonzima Jean Bosco, RSSB number 10233419K"]}
      actions={
        <>
          <Button variant="secondary">Request changes</Button>
          <Button variant="primary">Approve claim</Button>
        </>
      }
    />
  );
}
```

### A record header for an employer

```tsx
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

export function EmployerHeader() {
  return (
    <PageHeader
      avatar={<Avatar size="xl" kind="organisation" name="Umucyo Builders Ltd" decorative />}
      title="Umucyo Builders Ltd"
      badge={
        <Badge size="md" variant="success" showIcon>
          Up to date
        </Badge>
      }
      meta={["Employer number 102938", "Kicukiro, Kigali"]}
    />
  );
}
```

### Above tabs

```tsx
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function MemberTabs() {
  return (
    <div className="flex flex-col gap-16">
      <PageHeader title="Kamikazi Eliane" />
      <Tabs defaultValue="personal">
        <TabsList aria-label="Member record">
          <TabsTrigger value="personal">Personal details</TabsTrigger>
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
```

### More actions in a menu

```tsx
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";

export function EmployeesHeader() {
  return (
    <PageHeader
      title="Employees"
      actions={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" iconOnly aria-label="More actions for employees">
                <Icon name="more" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem leadingIcon="document-download">Download the list</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button leadingIcon="user-add">Add employee</Button>
        </>
      }
    />
  );
}
```

### A step back in a phone flow

```tsx
"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";

export function AccountNumberHeader() {
  const router = useRouter();
  return <PageHeader onBack={() => router.back()} backLabel="Your bank" title="Account number" />;
}
```

### Back link through the router

```tsx
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";

export function ClaimHeader() {
  return <PageHeader backHref="/claims" backAs={Link} backLabel="Claims" title="CLM-2026-0142" />;
}
```

## Bad examples, with the fix

### A size or variant the header does not have

```tsx bad unknown-prop
import { PageHeader } from "@/components/ui/page-header";

export function Large() {
  return <PageHeader size="lg" variant="record" title="Pension applications" />;
}
```

Fix: the title is always `feature-bold`; a record header is the same component with `avatar`, `badge` and `meta`.

### A restyled title

```tsx bad colour-literal
import { PageHeader } from "@/components/ui/page-header";

export function Restyled() {
  return <PageHeader className="text-[#3725c7]" title="Pension applications" />;
}
```

Fix: leave colour and type to the component; `className` is for layout only.

### Status in the description, three primary actions, back link and breadcrumbs together (review only)

```tsx bad
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function Cluttered() {
  return (
    <PageHeader
      backHref="/applications"
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbItem href="/applications">Applications</BreadcrumbItem>
          <BreadcrumbItem>APP-2026-00871</BreadcrumbItem>
        </Breadcrumbs>
      }
      title="APPLICATION DETAILS"
      description="Status: changes requested. Spouse. Survivor's pension."
      actions={
        <>
          <Button>Print</Button>
          <Button>Download</Button>
          <Button>Update life certificate</Button>
        </>
      }
    />
  );
}
```

Fix: breadcrumbs only; the applicant's name as the title in sentence case; the status as `badge`, the facts as `meta`; one primary action, the others in a Dropdown menu.

### A back link and a breadcrumb on the same screen (review only)

```tsx bad
import { PageHeader } from "@/components/ui/page-header";

export function DuplicateHeader() {
  return <PageHeader backHref="/applications/duplicates" backLabel="Possible duplicates" icon="profile-2user" title="Possible duplicate member" />;
}
```

Fix: inside the App shell leave `backHref` out: the Top bar's breadcrumb ("Applications › Possible duplicates › Possible duplicate member") is the way back, and below 1024 it becomes the one back link. Two ways back say the same thing twice, and can disagree.

### A sentence under every title (review only)

```tsx bad
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function Explained() {
  return (
    <PageHeader
      title="Pension applications"
      description="Applications assigned to your team, newest first."
      divider
      actions={<Button leadingIcon="add">New application</Button>}
    />
  );
}
```

Fix: drop the description and the divider; the title says what the page is, the table's sort says the order. Keep a sentence only when the person needs it to act (a deadline, a consequence).

### A big title that repeats the menu item (review only)

```tsx bad
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function Repeated() {
  return <PageHeader title="Dashboard" actions={<Button leadingIcon="add">New application</Button>} />;
}
```

Fix: `hideTitle` (the menu's selected item already says "Dashboard"; the `h1` stays for screen readers), and the action at the end of the first section's title row.

### An intro on every page (review only)

```tsx bad
import { NoClaimsIllustration } from "@/components/illustrations/no-claims";
import { PageHeader } from "@/components/ui/page-header";

export function ClaimsList() {
  return <PageHeader title="My claims" description="Every claim you have sent, newest first." illustration={<NoClaimsIllustration />} />;
}
```

Fix: a list reached from the menu takes `hideTitle` and starts with its table; the intro is only for the landing page that opens a group of services.

```tsx
import { PageHeader } from "@/components/ui/page-header";

export function ClaimsList() {
  return <PageHeader title="My claims" hideTitle />;
}
```
