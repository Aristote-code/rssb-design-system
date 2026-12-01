import { MemberSummary } from "@/registry/ui/member-summary";

/* A status that needs attention soon: warning, in words. */
export function CoverEnding() {
  return (
    <MemberSummary
      name="Habimana Eric"
      status={{ label: "Cover ends 30 Dec 2026", tone: "warning" }}
      facts={[
        { label: "RSSB number", value: "10512288K", copyable: true },
        { label: "National ID", value: "1 1990 8 0145521 0 31", copyValue: "1199080145521031", copyable: true, sensitive: true },
        { label: "Phone", value: "+250 722 400 118", copyValue: "+250722400118", copyable: true, sensitive: true },
        { label: "Date of birth", value: "4 Jul 1990" },
      ]}
    />
  );
}
