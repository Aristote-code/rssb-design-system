import { SectionNav } from "@/registry/ui/section-nav";

export function FacilityClaimRail() {
  return (
    <SectionNav
      layout="vertical"
      title="Claim CLM-2026-0142"
      current="fc-services"
      items={[
        { id: "fc-patient", label: "Patient", icon: "profile-circle" },
        { id: "fc-visit", label: "Visit", icon: "hospital" },
        { id: "fc-services", label: "Services billed", icon: "receipt-text", count: 7 },
        { id: "fc-attachments", label: "Attachments", icon: "document-copy", count: 2 },
      ]}
      className="w-sidenav-width"
    />
  );
}
