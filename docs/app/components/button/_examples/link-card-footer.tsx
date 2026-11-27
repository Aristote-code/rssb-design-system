import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";

export default function LinkCardFooter() {
  return (
    <Card>
      <CardHeader eyebrow="Pension">
        <CardTitle>November 2026 contribution</CardTitle>
        <CardDescription>Declared by Inyange Industries Ltd</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">RWF 45,000 due by 15 December</p>
      <CardFooter>
        <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
          <a href="#link-card-footer">Pay contribution</a>
        </Button>
      </CardFooter>
    </Card>
  );
}
