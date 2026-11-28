import { SectionNav } from "@/registry/ui/section-nav";

export function WithIcons() {
  return (
    <SectionNav
      layout="vertical"
      title="Settings"
      current="contact"
      items={[
        { id: "profile", label: "Profile", icon: "profile-circle" },
        { id: "contact", label: "Contact details", icon: "call" },
        { id: "bank", label: "Bank account", icon: "card" },
        { id: "security", label: "Security", icon: "shield-tick" },
      ]}
      className="w-sidenav-width"
    />
  );
}
