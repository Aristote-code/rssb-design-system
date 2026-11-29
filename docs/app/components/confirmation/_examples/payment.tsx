import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";

export function SavingsReceived() {
  return (
    <Confirmation
      titleAs="h2"
      title="RWF 5,000 saved"
      description="Your Ejo Heza contribution from MTN Mobile Money 078 *** 4421 has arrived."
      reference="EJH-TX-88213045"
      actions={
        <>
          <Button variant="outline">Save again</Button>
          <Button asChild>
            <a href="#balance">See my balance</a>
          </Button>
        </>
      }
    />
  );
}
