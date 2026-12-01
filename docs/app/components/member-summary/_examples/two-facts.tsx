import { MemberSummary } from "@/registry/ui/member-summary";

/* A voluntary saver: a plain fact as the status, and only the two facts this product needs. */
export function VoluntarySaver() {
  return (
    <MemberSummary
      name="Kayitesi Immaculée"
      status={{ label: "Voluntary saver", tone: "neutral" }}
      facts={[
        { label: "Ejo Heza number", value: "EH-0045821", copyable: true },
        { label: "Phone", value: "+250 783 900 214", copyValue: "+250783900214", copyable: true, sensitive: true },
      ]}
    />
  );
}
