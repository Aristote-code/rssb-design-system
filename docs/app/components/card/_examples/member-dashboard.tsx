import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";

export function MemberDashboard() {
  return (
    <div className="grid gap-16 sm:grid-cols-2">
      <Card as="section">
        <CardHeader eyebrow="Pension">
          <CardTitle as="h2">November 2026 contribution</CardTitle>
          <CardDescription>Declared by Inyange Industries Ltd</CardDescription>
        </CardHeader>
        <p className="m-0 text-hero-bold text-primary">RWF 45,000</p>
        <p className="m-0 text-caption-regular text-secondary">Due by 15 December 2026</p>
        <CardFooter>
          <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
            <a href="#contributions/2026-11">View contribution</a>
          </Button>
        </CardFooter>
      </Card>
      <Card as="section">
        <CardHeader eyebrow="Medical insurance">
          <CardTitle as="h2">Your cover</CardTitle>
          <CardDescription>You and 3 dependants</CardDescription>
        </CardHeader>
        <p className="m-0 text-hero-bold text-primary">Full cover</p>
        <p className="m-0 text-caption-regular text-secondary">Renews on 1 July 2027</p>
        <CardFooter>
          <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
            <a href="#cover">View cover</a>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
