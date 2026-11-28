import { Badge } from "@/registry/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

export function ClaimReview() {
  return (
    <section className="grid gap-16" aria-labelledby="claim-title">
      <div className="flex flex-wrap items-center gap-12">
        <h3 id="claim-title" className="m-0 text-feature-bold text-primary">
          Claim CLM-2026-0142
        </h3>
        <Badge variant="primary">In review</Badge>
      </div>
      <Tabs defaultValue="patient">
        <TabsList aria-labelledby="claim-title">
          <TabsTrigger value="patient">Patient</TabsTrigger>
          <TabsTrigger value="treatment">Treatment</TabsTrigger>
          <TabsTrigger value="attachments" count={3} countLabel="3 files">
            Attachments
          </TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="patient">
          <dl className="m-0 grid grid-cols-2 gap-x-16 gap-y-8">
            <dt className="text-caption-medium text-secondary">Name</dt>
            <dd className="m-0 text-primary">Jean Bosco Habimana</dd>
            <dt className="text-caption-medium text-secondary">Member number</dt>
            <dd className="m-0 text-primary">RSSB-0042-7781</dd>
          </dl>
        </TabsContent>
        <TabsContent value="treatment">
          <p className="m-0 text-secondary">Outpatient visit at CHUK on 28 October 2026, RWF 46,500.</p>
        </TabsContent>
        <TabsContent value="attachments">
          <p className="m-0 text-secondary">Invoice, prescription and medical report.</p>
        </TabsContent>
        <TabsContent value="history">
          <p className="m-0 text-secondary">Submitted on 3 November 2026 by CHUK.</p>
        </TabsContent>
      </Tabs>
    </section>
  );
}
