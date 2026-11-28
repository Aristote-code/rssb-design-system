import type { Metadata } from "next";
import { Input } from "@/registry/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsOrientation } from "@/registry/ui/tabs";
import { ClaimsPeriod } from "../_examples/controlled";
import { StatementLoader } from "../_examples/manual";

/** Test fixture (not in the nav, not indexed): each orientation x state, one per [data-case] cell, for tests/tabs.test.mjs. */
export const metadata: Metadata = { title: "Tabs fixtures", robots: { index: false } };

const TABS = [
  { value: "overview", label: "Overview", icon: "home" as const },
  { value: "contributions", label: "Contributions", icon: "wallet" as const },
  { value: "claims", label: "Claims", icon: "receipt" as const, count: 3 },
  { value: "documents", label: "Documents", icon: "document" as const, disabled: true },
  { value: "messages", label: "Messages", icon: "sms" as const },
];

function Set({ orientation, idPrefix, icons = false }: { orientation: TabsOrientation; idPrefix: string; icons?: boolean }) {
  return (
    <Tabs id={idPrefix} defaultValue="overview" orientation={orientation}>
      <TabsList aria-label={`Member record (${idPrefix})`}>
        {TABS.map((t) => (
          <TabsTrigger key={t.value} value={t.value} count={t.count} disabled={t.disabled} icon={icons ? t.icon : undefined}>
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map((t) => (
        <TabsContent key={t.value} value={t.value}>
          <p className="m-0">{`${t.label} panel`}</p>
        </TabsContent>
      ))}
    </Tabs>
  );
}

export default function TabsFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <h1 className="m-0 text-heading-3">Tabs fixtures</h1>
      <section data-case="horizontal">
        <Set orientation="horizontal" idPrefix="fx-h" />
      </section>
      <section data-case="horizontal-icons">
        <Set orientation="horizontal" idPrefix="fx-hi" icons />
      </section>
      <section data-case="vertical">
        <Set orientation="vertical" idPrefix="fx-v" />
      </section>
      <section data-case="vertical-icons">
        <Set orientation="vertical" idPrefix="fx-vi" icons />
      </section>
      <section data-case="no-default">
        <Tabs>
          <TabsList aria-label="No default">
            <TabsTrigger value="first" disabled>
              First
            </TabsTrigger>
            <TabsTrigger value="second">Second</TabsTrigger>
          </TabsList>
          <TabsContent value="first">First panel</TabsContent>
          <TabsContent value="second">Second panel</TabsContent>
        </Tabs>
      </section>
      <section data-case="overflow" className="w-full max-w-measure-narrow">
        <div className="w-full">
          <Tabs defaultValue="t1">
            <TabsList aria-label="Overflowing">
              {["Overview", "Employees", "Declarations", "Payments", "Arrears", "Documents", "Contacts"].map((l, i) => (
                <TabsTrigger key={l} value={`t${i}`}>
                  {l}
                </TabsTrigger>
              ))}
            </TabsList>
            {["Overview", "Employees", "Declarations", "Payments", "Arrears", "Documents", "Contacts"].map((l, i) => (
              <TabsContent key={l} value={`t${i}`}>
                {`${l} panel`}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>
      <section data-case="controlled">
        <ClaimsPeriod />
      </section>
      <section data-case="manual">
        <StatementLoader />
      </section>
      <section data-case="kept">
        <Tabs defaultValue="a">
          <TabsList aria-label="Kept state">
            <TabsTrigger value="a">Form</TabsTrigger>
            <TabsTrigger value="b">Other</TabsTrigger>
          </TabsList>
          <TabsContent value="a">
            <Input id="kept-input" label="Note" />
          </TabsContent>
          <TabsContent value="b">Other panel</TabsContent>
        </Tabs>
      </section>
    </main>
  );
}
