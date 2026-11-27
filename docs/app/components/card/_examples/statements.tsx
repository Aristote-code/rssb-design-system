import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";

const YEARS = [
  { year: "2025", detail: "12 contributions, RWF 540,000" },
  { year: "2024", detail: "12 contributions, RWF 498,000" },
  { year: "2023", detail: "9 contributions, RWF 351,000" },
];

export function Statements() {
  return (
    <ul className="m-0 grid list-none gap-16 p-0 sm:grid-cols-3">
      {YEARS.map((y) => (
        <li key={y.year} className="grid">
          <Card padding="md">
            <CardHeader>
              <CardTitle>{`${y.year} statement`}</CardTitle>
              <CardDescription>{y.detail}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button asChild variant="link" size="sm" leadingIcon="document-download">
                <a href={`#statement-${y.year}.pdf`} download aria-label={`Download statement for ${y.year}`}>
                  Download statement
                </a>
              </Button>
            </CardFooter>
          </Card>
        </li>
      ))}
    </ul>
  );
}
