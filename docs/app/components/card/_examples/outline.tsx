import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

export function MedicalCover() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Community-based health insurance</CardTitle>
        <CardDescription>Covers you and 4 members of your household</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">Paid until 30 June 2027</p>
    </Card>
  );
}
