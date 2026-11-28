import { Divider } from "@/registry/ui/divider";

export function SettingsSections() {
  return (
    <div className="grid gap-24">
      <section className="grid gap-4">
        <h4 className="text-content-bold text-primary">Profile</h4>
        <p className="text-caption-regular text-secondary">Name, date of birth and national ID</p>
      </section>
      <Divider />
      <section className="grid gap-4">
        <h4 className="text-content-bold text-primary">Contact details</h4>
        <p className="text-caption-regular text-secondary">Phone number, email and address</p>
      </section>
      <Divider />
      <section className="grid gap-4">
        <h4 className="text-content-bold text-primary">Security</h4>
        <p className="text-caption-regular text-secondary">PIN and two-step verification</p>
      </section>
    </div>
  );
}
