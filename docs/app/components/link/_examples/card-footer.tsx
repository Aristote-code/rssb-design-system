import { Badge } from "@/registry/ui/badge";
import { Card, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { Link } from "@/registry/ui/link";

export function RecentClaimsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h4">Recent claims</CardTitle>
      </CardHeader>
      <ul className="grid gap-8 text-caption-regular text-primary">
        <li className="flex items-center justify-between gap-8">
          CLM-2026-0142 · Hospital stay <Badge variant="primary">In review</Badge>
        </li>
        <li className="flex items-center justify-between gap-8">
          CLM-2026-0098 · Prescription <Badge variant="success">Paid</Badge>
        </li>
      </ul>
      <CardFooter>
        <Link variant="standalone" size="sm" arrow="forward" href="#claims">
          View all claims
        </Link>
      </CardFooter>
    </Card>
  );
}
