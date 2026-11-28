import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";
import { FeaturedIcon } from "@/registry/ui/featured-icon";

/* Member home: one card per service, an outline icon above the title. */
export function ServiceCards() {
  const services = [
    { icon: "health", title: "Medical insurance", text: "Your cover, dependants and the facilities you can use." },
    { icon: "wallet-money", title: "Pension", text: "Contributions so far and your expected monthly pension." },
    { icon: "receipt-text", title: "Claims", text: "Send a claim and follow it until it is paid." },
  ] as const;
  return (
    <div className="grid gap-16 sm:grid-cols-3">
      {services.map((s) => (
        <Card key={s.title} className="flex flex-col gap-16">
          <FeaturedIcon icon={s.icon} variant="outline" />
          <CardHeader>
            <CardTitle as="h3">{s.title}</CardTitle>
            <CardDescription>{s.text}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
