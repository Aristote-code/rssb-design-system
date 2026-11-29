# Page header: rules for agents

Facts (props, values, tokens) are in [page-header.spec.json](page-header.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/page-header.tsx` to `components/ui/page-header.tsx` unchanged, with `link.tsx`, `icon.tsx` and `icon-data.ts` beside it, then:

```tsx
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function ApplicationsHeader() {
  return (
    <PageHeader
      title="Pension applications"
      description="Review old-age, invalidity and survivor's pension applications sent by members."
      actions={<Button leadingIcon="add">New application</Button>}
    />
  );
}
```

## Rules

1. **One per screen, first in the App shell's main region.** Its title is the page's one `h1` and the product's page title look (`feature-bold` 24/32), in the same words as the navigation item that opened it; the TopBar above it carries no title. Use `titleAs="h2"` only when the header tops a tab panel, drawer or section, so the page keeps one `h1`.
2. **Title:** the page's name or, on a record page, the record's name ("Kamikazi Eliane", "Claim CLM-2026-0142"). Sentence case. It is drawn in `feature-bold`; never restyle it.
3. **Description:** one sentence on what the page is for. Status goes in `badge`, facts in `meta`, never in the description.
4. **Actions:** the page's own, at most two Buttons, the main one last and at most one `primary` on the page. More actions go in a Dropdown menu behind an outline icon Button placed before the main action. Row actions stay in their table row.
5. **Way back:** `backHref` + `backLabel` (the parent page's name) on a page one level down; `breadcrumbs` (the RSSB Breadcrumbs) two or more levels down. Never both; none on a top-level page.
6. **Record header:** `avatar` (the Avatar at its xl size, decorative) for a person or an organisation, or `icon` (an RSSB icon name, drawn bulk on a 64 round holder) for a claim, an application or a case; `badge` (one Badge `size="md"` with `showIcon`: a case status takes its variant from the Badge's badgeStatusVariants map; the dot is for lists and tables, the icon for record pages and headers); and `meta` (an array of short facts: the IDs first, "RSSB number 10467015E", "National ID 1 1995 8 0023450 0 22"). Use them only on a page about one record.
7. **Divider:** leave it on, except `divider={false}` directly above Tabs or a toolbar that draws its own edge.
8. **Never restyle or fix the width.** `className` is for layout only (margin, grid placement). Every word comes from the translation files and wraps.
9. **Back link kinds:** `backHref` for a link (with `backAs` for a router link); `onBack` alone for a step back without an address, drawn as a button. Name the place it goes back to.

## Good examples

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
  return <PageHeader backHref="/applications" backLabel="Applications" title="Apply for pension" description="Check the member's details, then choose the pension and the payment account." />;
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

### Above tabs, without the divider

```tsx
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function MemberTabs() {
  return (
    <div className="flex flex-col gap-16">
      <PageHeader title="Kamikazi Eliane" divider={false} />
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
  return <PageHeader onBack={() => router.back()} backLabel="Your bank" title="Account number" divider={false} />;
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
