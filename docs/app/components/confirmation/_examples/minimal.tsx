import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";

export function LifeCertificateSent() {
  return (
    <Confirmation
      titleAs="h2"
      title="Life certificate sent"
      description="Your pension keeps being paid. We will remind you next year."
      actions={
        <Button asChild>
          <a href="#home">Go to home</a>
        </Button>
      }
    />
  );
}
