"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

const TITLES: Record<string, string> = { week: "this week", month: "this month", year: "this year" };

export function ClaimsPeriod() {
  const [period, setPeriod] = React.useState("month");
  return (
    <div className="grid gap-16">
      <Tabs value={period} onValueChange={setPeriod}>
        <TabsList aria-label="Claims received">
          <TabsTrigger value="week">This week</TabsTrigger>
          <TabsTrigger value="month">This month</TabsTrigger>
          <TabsTrigger value="year">This year</TabsTrigger>
        </TabsList>
        <TabsContent value="week">
          <p className="m-0 text-secondary">38 claims received.</p>
        </TabsContent>
        <TabsContent value="month">
          <p className="m-0 text-secondary">164 claims received.</p>
        </TabsContent>
        <TabsContent value="year">
          <p className="m-0 text-secondary">1,902 claims received.</p>
        </TabsContent>
      </Tabs>
      <p role="status" className="m-0 text-caption-regular text-muted">
        {`Showing claims received ${TITLES[period]}`}
      </p>
    </div>
  );
}
