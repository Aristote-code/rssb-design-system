import type { Metadata } from "next";
import { MemberSummary, type MemberSummaryFact } from "@/registry/ui/member-summary";

/** Test fixture (not in the nav, not indexed): every tone, facts copyable and sensitive, too many facts, no status, one per [data-case] cell. */
export const metadata: Metadata = { title: "Member summary fixtures", robots: { index: false } };

const facts: MemberSummaryFact[] = [
  { label: "RSSB number", value: "10467015E", copyable: true },
  { label: "National ID", value: "1 1985 8 0023450 0 22", copyValue: "1198580023450022", copyable: true, sensitive: true },
  { label: "Phone", value: "+250 788 123 456", copyValue: "+250788123456", copyable: true, sensitive: true },
  { label: "Date of birth", value: "27 Mar 1985" },
];

export default function MemberSummaryFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 py-24">
      <h1>Member summary fixtures</h1>
      <div data-case="default">
        <MemberSummary id="fx-default" name="Julie Ineza" status={{ label: "Medical cover active", tone: "success" }} facts={facts} />
      </div>
      <div data-case="warning">
        <MemberSummary name="Habimana Eric" status={{ label: "Cover ends 30 Dec 2026", tone: "warning" }} facts={facts.slice(0, 2)} />
      </div>
      <div data-case="neutral">
        <MemberSummary name="Kayitesi Immaculée" status={{ label: "Voluntary saver", tone: "neutral" }} facts={facts.slice(2, 3)} />
      </div>
      <div data-case="no-status">
        <MemberSummary name="Uwase Mutoni" facts={facts.slice(0, 1)} nameAs="h3" />
      </div>
      <div data-case="too-many">
        <MemberSummary name="Mugisha Jean" facts={[...facts, { label: "Employer", value: "Umucyo Builders Ltd" }]} />
      </div>
    </main>
  );
}
