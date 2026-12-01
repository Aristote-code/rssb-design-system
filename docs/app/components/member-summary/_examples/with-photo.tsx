import { MemberSummary } from "@/registry/ui/member-summary";

/* With the member's photo: the avatar shows it, the initials stay underneath while it loads. */
export function WithPhoto() {
  return (
    <MemberSummary
      name="Uwase Mutoni"
      src="/modal/member-photo.jpg"
      status={{ label: "RAMA eligible", tone: "success" }}
      facts={[
        { label: "RSSB number", value: "10388124B", copyable: true },
        { label: "National ID", value: "1 1992 7 0098812 1 04", copyValue: "1199270098812104", copyable: true, sensitive: true },
        { label: "Phone", value: "+250 788 640 221", copyValue: "+250788640221", copyable: true, sensitive: true },
        { label: "Date of birth", value: "12 Feb 1992" },
      ]}
    />
  );
}
