import { MemberSummary } from "@/registry/ui/member-summary";

/* The top of a member's home: who they are, whether they are covered, and the numbers they copy. */
export function JulieIneza() {
  return (
    <MemberSummary
      name="Julie Ineza"
      status={{ label: "Medical cover active", tone: "success" }}
      facts={[
        { label: "RSSB number", value: "10467015E", copyable: true },
        { label: "National ID", value: "1 1985 8 0023450 0 22", copyValue: "1198580023450022", copyable: true, sensitive: true },
        { label: "Phone", value: "+250 788 123 456", copyValue: "+250788123456", copyable: true, sensitive: true },
        { label: "Date of birth", value: "27 Mar 1985" },
      ]}
    />
  );
}
