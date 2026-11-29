"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PageHeader } from "@/registry/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";
import { LayoutShell } from "./shell";

/* L3 Record detail: the record's header (name, status with its icon, IDs), Tabs, Cards of facts. */
export function RecordLayout() {
  return (
    <LayoutShell id="l3" current="members">
      <PageHeader
        titleAs="h2"
        backHref="#l3-members"
        backLabel="Members"
        icon="profile-circle"
        title="Kamikazi Eliane"
        badge={<Badge size="md" variant="success" showIcon>Active</Badge>}
        meta={["RSSB number 10467015E", "National ID 1 1958 8 0023450 0 22"]}
        actions={<Button variant="outline" leadingIcon="edit">Edit details</Button>}
        divider={false}
      />
      <Tabs defaultValue="overview">
        <TabsList aria-label="Member record">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
          <TabsTrigger value="claims" count={2}>Claims</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle as="h3">Personal details</CardTitle>
            </CardHeader>
            <DescriptionList columns={2} aria-label="Personal details">
              <DescriptionItem label="Date of birth" date="1958-03-14" />
              <DescriptionItem label="Employer">Kigali Logistics Ltd</DescriptionItem>
              <DescriptionItem label="Monthly pension" amount={394654} />
              <DescriptionItem label="Phone">0788 123 456</DescriptionItem>
            </DescriptionList>
          </Card>
        </TabsContent>
      </Tabs>
    </LayoutShell>
  );
}
