"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";
import { PageHeader } from "@/registry/ui/page-header";
import { SectionNav } from "@/registry/ui/section-nav";

/* L3 with a SectionNav: one long page read top to bottom (an employer's account, checked section by
   section during an inspection), so the sections stay on one page and the rail jumps between them. */
export function EmployerAccount() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        titleAs="h2"
        backHref="#employers"
        backLabel="Employers"
        icon="building"
        title="Umucyo Builders Ltd"
        badge={<Badge size="md" variant="warning" showIcon>Declaration overdue</Badge>}
        meta={["Employer number 102938", "TIN 103 445 829"]}
        actions={<Button variant="outline" leadingIcon="edit">Edit details</Button>}
      />
      <div className="grid gap-24 lg:grid-cols-[auto_1fr]">
        <SectionNav
          title="Account sections"
          label="Employer account sections"
          items={[
            { id: "acc-company", label: "Company", icon: "building" },
            { id: "acc-contacts", label: "Contacts", icon: "profile-2user" },
            { id: "acc-compliance", label: "Compliance", icon: "shield-tick", count: 1, countTone: "error" },
          ]}
          className="lg:sticky lg:top-24 lg:w-sidenav-width lg:self-start"
        />
        <div className="flex flex-col gap-24">
          <Card as="section" id="acc-company" aria-label="Company">
            <CardHeader>
              <CardTitle as="h3">Company</CardTitle>
            </CardHeader>
            <DescriptionList columns={2} aria-label="Company">
              <DescriptionItem label="Sector">Construction</DescriptionItem>
              <DescriptionItem label="Registered" date="2014-06-02" />
              <DescriptionItem label="Employees">24</DescriptionItem>
              <DescriptionItem label="District">Gasabo</DescriptionItem>
            </DescriptionList>
          </Card>
          <Card as="section" id="acc-contacts" aria-label="Contacts">
            <CardHeader>
              <CardTitle as="h3">Contacts</CardTitle>
            </CardHeader>
            <ListRowCardGroup aria-label="Contacts">
              <ListRowCard icon="user" title="Uwase Mutoni" description="Administrator · 0788 456 120" />
            </ListRowCardGroup>
          </Card>
          <Card as="section" id="acc-compliance" aria-label="Compliance">
            <CardHeader>
              <CardTitle as="h3">Compliance</CardTitle>
            </CardHeader>
            <DescriptionList aria-label="Compliance">
              <DescriptionItem label="October declaration">Not received</DescriptionItem>
              <DescriptionItem label="Unpaid penalties" amount={45000} />
            </DescriptionList>
          </Card>
        </div>
      </div>
    </div>
  );
}
