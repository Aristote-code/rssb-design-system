import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";
import { FeaturedIcon } from "@/registry/ui/featured-icon";

/* Kinyarwanda: longer words wrap beside the icon, which keeps its size and stays at the top. */
export function TranslatedCard() {
  return (
    <Card lang="rw" className="flex items-start gap-16">
      <FeaturedIcon icon="calendar-tick" tone="primary" />
      <CardHeader>
        <CardTitle as="h3">Gahunda yo kwivuza yemejwe</CardTitle>
        <CardDescription>Uzakirwa ku bitaro bya Kibagabaga ku wa 4 Ukuboza 2026 saa tatu za mu gitondo.</CardDescription>
      </CardHeader>
    </Card>
  );
}
