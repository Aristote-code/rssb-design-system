"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";
import { PageHeader } from "@/registry/ui/page-header";
import { LayoutShell } from "./shell";

/* L1 App shell: the frame every other layout sits in. */
export function AppShellLayout() {
  return (
    <LayoutShell id="l1" current="dashboard">
      <PageHeader titleAs="h2" title="Dashboard" description="The page starts with its PageHeader; its title is the page's h1." />
      <Card>
        <CardHeader>
          <CardTitle as="h3">The page's content</CardTitle>
          <CardDescription>One of the layouts L2 to L12 goes here.</CardDescription>
        </CardHeader>
      </Card>
    </LayoutShell>
  );
}
