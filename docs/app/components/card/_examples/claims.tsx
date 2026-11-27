import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

const CLAIMS = [
  { id: "CLM-2026-0142", type: "Medical insurance", detail: "Submitted on 3 November 2026, in review" },
  { id: "CLM-2026-0117", type: "Maternity leave", detail: "Paid on 21 October 2026" },
  { id: "CLM-2026-0093", type: "Occupational injury", detail: "We need a medical report from you" },
];

export function ClaimsList() {
  return (
    <ul className="m-0 grid list-none gap-12 p-0" aria-label="Your claims">
      {CLAIMS.map((c) => (
        <li key={c.id}>
          <Card padding="md">
            <CardHeader eyebrow={c.type}>
              <CardTitle href={`#claims/${c.id}`}>{`Claim ${c.id}`}</CardTitle>
              <CardDescription>{c.detail}</CardDescription>
            </CardHeader>
            {/* RSSB-GAP: component · Badge · card/_examples/claims.tsx · the status in words in the description · the claim status ("In review", "Paid", "Action needed") belongs in a Badge, being built in parallel */}
          </Card>
        </li>
      ))}
    </ul>
  );
}
