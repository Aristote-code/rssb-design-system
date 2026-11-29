"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { CommentThread, type CommentThreadNote } from "@/registry/ui/comment-thread";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Grid } from "@/registry/ui/grid";
import { PageHeader } from "@/registry/ui/page-header";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";
import { Timeline, TimelineItem } from "@/registry/ui/timeline";

const NOTES: CommentThreadNote[] = [
  { id: "n2", author: { id: "u7", name: "Mugisha Patrick", role: "Benefits officer" }, time: "10:42", dateTime: "2026-11-28T10:42", body: "Called about the October payment. It was paid on 2 November; she will check with her bank.", internal: true },
  { id: "n1", author: { id: "u3", name: "Ingabire Diane", role: "Call centre" }, time: "12 Nov 2026", dateTime: "2026-11-12T09:15", body: "Asked for a pension certificate. Sent by SMS link." },
];

/* L3 Record detail, staff: the record's header (back link, avatar holder, name, one status with its
   icon, IDs, two actions with the rest in a menu), then Tabs for views people look at one at a time. */
export function MemberRecord() {
  const [notes, setNotes] = React.useState(NOTES);
  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        titleAs="h2"
        backHref="#members"
        backLabel="Members"
        icon="profile-circle"
        title="Kamikazi Eliane"
        badge={<Badge size="md" variant="success" showIcon>Receiving pension</Badge>}
        meta={["RSSB number 10467015E", "National ID 1 1958 8 0023450 0 22"]}
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button variant="outline" iconOnly leadingIcon="more" aria-label="More actions for Kamikazi Eliane" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem leadingIcon="printer">Print pension certificate</DropdownMenuItem>
                <DropdownMenuItem leadingIcon="pause">Stop payments</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" leadingIcon="edit">Edit details</Button>
          </>
        }
        divider={false}
      />
      <Tabs defaultValue="overview">
        <TabsList aria-label="Member record">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="notes" count={notes.length}>Notes</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Grid columns={2} gap={24}>
            <Card>
              <CardHeader>
                <CardTitle as="h3">Personal details</CardTitle>
              </CardHeader>
              <DescriptionList aria-label="Personal details">
                <DescriptionItem label="Date of birth" date="1958-03-14" />
                <DescriptionItem label="Phone">0788 123 456</DescriptionItem>
                <DescriptionItem label="District">Huye</DescriptionItem>
                <DescriptionItem label="Preferred language">Kinyarwanda</DescriptionItem>
              </DescriptionList>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle as="h3">Pension</CardTitle>
              </CardHeader>
              <DescriptionList aria-label="Pension">
                <DescriptionItem label="Benefit">Old age pension</DescriptionItem>
                <DescriptionItem label="Monthly amount" amount={394654} />
                <DescriptionItem label="Paid since" date="2023-04-01" />
                <DescriptionItem label="Bank account">Bank of Kigali ···· 4410</DescriptionItem>
              </DescriptionList>
            </Card>
          </Grid>
          <Card className="mt-24">
            <CardHeader>
              <CardTitle as="h3">History</CardTitle>
            </CardHeader>
            <Timeline size="sm" aria-label="Record history">
              <TimelineItem status="complete" title="November pension paid" time="2 Nov 2026" dateTime="2026-11-02" />
              <TimelineItem status="complete" title="Life certificate confirmed" time="14 Oct 2026" dateTime="2026-10-14" />
              <TimelineItem status="complete" title="Phone number changed" time="3 Sep 2026" dateTime="2026-09-03" />
            </Timeline>
          </Card>
        </TabsContent>
        <TabsContent value="contributions">
          <Table>
            <TableCaption visuallyHidden>Contributions by year</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Year</TableHead>
                <TableHead>Employer</TableHead>
                <TableHead align="end">Months</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell primary>2018</TableCell>
                <TableCell>Kigali Logistics Ltd</TableCell>
                <TableCell align="end">12</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TabsContent>
        <TabsContent value="payments">
          <Timeline size="sm" aria-label="Payments">
            <TimelineItem status="complete" title="394,654 RWF paid" time="2 Nov 2026" dateTime="2026-11-02" />
          </Timeline>
        </TabsContent>
        <TabsContent value="notes">
          <CommentThread
            label="Notes on Kamikazi Eliane"
            notes={notes}
            currentUserId="u7"
            allowInternal
            onPost={(body, { internal }) => setNotes((n) => [{ id: `n${n.length + 1}`, author: { id: "u7", name: "Mugisha Patrick", role: "Benefits officer" }, time: "Now", body, internal }, ...n])}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
