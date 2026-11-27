import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

export function ClaimLink() {
  return (
    <Card>
      <CardHeader eyebrow="Medical insurance">
        <CardTitle href="#claims/CLM-2026-0142">Claim CLM-2026-0142</CardTitle>
        <CardDescription>Submitted on 3 November 2026 for Uwase Diane</CardDescription>
      </CardHeader>
    </Card>
  );
}
