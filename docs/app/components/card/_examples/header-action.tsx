import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

export function PaymentDetails() {
  return (
    <Card>
      <CardHeader
        action={
          <Button variant="tertiary" size="sm" aria-label="Change payment details">
            Change
          </Button>
        }
      >
        <CardTitle>Payment details</CardTitle>
        <CardDescription>Where we pay your pension</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">MTN Mobile Money, 078 812 3456</p>
    </Card>
  );
}
