"use client";

import * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { CommentThread, type CommentThreadNote } from "@/registry/ui/comment-thread";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Lookup } from "@/registry/ui/lookup";
import { PageHeader } from "@/registry/ui/page-header";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

const NOTES: CommentThreadNote[] = [
  { id: "n2", author: { id: "u3", name: "Ingabire Diane", role: "Call centre" }, time: "12 Nov 2026", dateTime: "2026-11-12T09:15", body: "Asked why the October pension was late. Paid on 2 November; told her by phone." },
  { id: "n1", author: { id: "u7", name: "Mugisha Patrick", role: "Benefits officer" }, time: "3 Oct 2026", dateTime: "2026-10-03T14:20", body: "New bank account checked against her ID. Payments move to it from November.", internal: true },
];

/* L3 Record detail for the call centre: the Lookup stays at the top for the next caller, the record
   (header, Tabs) on the left, and the notes thread beside it so the agent reads the last calls and
   logs this one without leaving the tab they are on. */
export function CallCentreRecord() {
  const [query, setQuery] = React.useState("10467015E");
  const [notes, setNotes] = React.useState(NOTES);
  return (
    <div className="flex flex-col gap-24">
      <Lookup label="National ID, RSSB number or phone" value={query} onValueChange={setQuery} onLookup={() => {}} />
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-24">
        <div className="flex flex-col gap-24">
          <PageHeader
            titleAs="h2"
            icon="profile-circle"
            title="Kamikazi Eliane"
            badge={<Badge size="md" variant="success" showIcon>Receiving pension</Badge>}
            meta={["RSSB number 10467015E", "+250 788 552 019"]}
            divider={false}
          />
          <Tabs defaultValue="overview">
            <TabsList aria-label="Member record">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="claims">Claims</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <Card>
                <CardHeader>
                  <CardTitle as="h3">Pension</CardTitle>
                </CardHeader>
                <DescriptionList aria-label="Pension">
                  <DescriptionItem label="Monthly pension" amount={184500} />
                  <DescriptionItem label="Next payment" date="2026-12-05" />
                  <DescriptionItem label="Bank">Bank of Kigali, ending 0412</DescriptionItem>
                </DescriptionList>
              </Card>
            </TabsContent>
            <TabsContent value="payments">
              <Table>
                <TableCaption visuallyHidden>Last pension payments</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Paid on</TableHead>
                    <TableHead align="end">Amount (RWF)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell primary>November 2026</TableCell>
                    <TableCell>5 Nov 2026</TableCell>
                    <TableCell align="end">184,500</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell primary>October 2026</TableCell>
                    <TableCell>2 Nov 2026</TableCell>
                    <TableCell align="end">184,500</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="claims">
              <p className="m-0 text-content-regular text-secondary">No open claims.</p>
            </TabsContent>
          </Tabs>
        </div>
        <Card>
          <CardHeader>
            <CardTitle as="h3">Call notes</CardTitle>
          </CardHeader>
          <CommentThread
            label="Call notes for Kamikazi Eliane"
            size="sm"
            notes={notes}
            currentUserId="u9"
            allowInternal
            onPost={(body, o) => setNotes((n) => [{ id: `n${n.length + 1}`, author: { id: "u9", name: "Uwera Sandrine", role: "Call centre" }, time: "Now", body, internal: o.internal }, ...n])}
          />
        </Card>
      </div>
    </div>
  );
}
