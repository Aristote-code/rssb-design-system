import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";

export function AnnualStatement() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>2025 contribution statement</CardTitle>
        <CardDescription>Every contribution your employers declared from January to December 2025</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button asChild variant="link" size="sm" leadingIcon="document-download">
          <a href="#statement-2025.pdf" download>
            Download statement
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
