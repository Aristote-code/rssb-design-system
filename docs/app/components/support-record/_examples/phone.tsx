"use client";

import { Badge } from "@/registry/ui/badge";
import { CommentThread } from "@/registry/ui/comment-thread";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PageHeader } from "@/registry/ui/page-header";

/* The record on a phone, for an officer in the field: back to the search, the header, the facts,
   then the notes thread with its composer. One column, no Tabs: sections in the order of the call. */
export function FieldRecordPhone() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        titleAs="h2"
        backHref="#search"
        backLabel="Search"
        icon="profile-circle"
        title="Kamikazi Eliane"
        badge={<Badge size="md" variant="success" showIcon>Receiving pension</Badge>}
        meta={["10467015E"]}
      />
      <DescriptionList aria-label="Pension">
        <DescriptionItem label="Monthly pension" amount={184500} />
        <DescriptionItem label="Next payment" date="2026-12-05" />
      </DescriptionList>
      <section aria-labelledby="field-notes" className="flex flex-col gap-12">
        <h3 id="field-notes" className="m-0 text-highlight-medium text-primary">Notes</h3>
        <CommentThread
          label="Notes for Kamikazi Eliane"
          size="sm"
          currentUserId="u9"
          allowInternal
          onPost={() => {}}
          notes={[{ id: "n1", author: { id: "u3", name: "Ingabire Diane", role: "Call centre" }, time: "12 Nov", dateTime: "2026-11-12T09:15", body: "Asked why the October pension was late. Paid on 2 November." }]}
        />
      </section>
    </div>
  );
}
