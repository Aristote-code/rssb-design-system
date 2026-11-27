import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

/* data-force-state="focus" draws the keyboard focus ring for this picture only; in a product the ring
   shows round the card when someone tabs to its link. */
export function DependantsLink() {
  return (
    <Card data-force-state="focus">
      <CardHeader>
        <CardTitle href="#dependants">Dependants</CardTitle>
        <CardDescription>3 people covered by your medical insurance</CardDescription>
      </CardHeader>
    </Card>
  );
}
