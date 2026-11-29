"use client";

import { Alert } from "@/registry/ui/alert";
import { AppShell } from "@/registry/ui/app-shell";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Input } from "@/registry/ui/input";
import { Link } from "@/registry/ui/link";
import { PageHeader } from "@/registry/ui/page-header";
import { TopBar, TopBarLanguage } from "@/registry/ui/top-bar";

/* A docs preview: on a product screen leave contained, mainId, text and titleAs out. */
export function StatementVerification() {
  return (
    <div className="h-[calc(var(--rssb-space-64)_*_10)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <AppShell
        contained
        variant="public"
        mainId="public-main"
        text={{ main: "Statement check page" }}
        topBar={
          <TopBar
            logo={
              <span className="flex items-center gap-8">
                <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
                  <Icon name="security-safe" variant="bulk" size={24} />
                </span>
                <span className="text-content-bold text-primary">RSSB</span>
              </span>
            }
          >
            <TopBarLanguage defaultValue="en" setDocumentLang={false} />
          </TopBar>
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-16">
            <span>© 2026 Rwanda Social Security Board</span>
            <span className="flex flex-wrap gap-16">
              <Link href="#help">Help</Link>
              <Link href="#privacy">Privacy</Link>
              <Link href="#terms">Terms of use</Link>
            </span>
          </div>
        }
      >
        <PageHeader titleAs="h2" title="Check a statement" description="Make sure a contribution statement or a pension certificate was issued by RSSB." />
        <form className="flex max-w-measure-narrow flex-col gap-16" onSubmit={(e) => e.preventDefault()}>
          <Input required label="Statement reference" hint="The 12 characters under the QR code, for example ST-2026-48213" />
          <div className="flex flex-wrap gap-8">
            <Button type="submit">Check statement</Button>
          </div>
        </form>
        <Alert variant="success" title="This statement is genuine" className="max-w-measure-narrow">
          Issued to Mukamana Grace on 28 November 2026.
        </Alert>
      </AppShell>
    </div>
  );
}
