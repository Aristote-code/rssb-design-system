import { Alert } from "@/registry/ui/alert";

export function ServiceDownBanner() {
  return (
    <Alert layout="banner" variant="error" title="Payments are unavailable">
      Mobile money payments are failing. Try again later or pay at a bank branch.
    </Alert>
  );
}
