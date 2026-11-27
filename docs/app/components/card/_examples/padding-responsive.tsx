import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

/* The default padding: 24 from the sm breakpoint (640) up, 16 below it, so a phone keeps its width for the content. */
export function NextPayment() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Next pension payment</CardTitle>
        <CardDescription>To your MTN Mobile Money number ending 456</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">RWF 182,500 on 25 December 2026</p>
    </Card>
  );
}
