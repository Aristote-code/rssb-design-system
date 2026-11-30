import { Alert } from "@/registry/ui/alert";

export function MaintenanceBanner() {
  return (
    <Alert layout="banner" variant="warning" title="Planned maintenance on Saturday 5 December 2026">
      Online services are unavailable from 22:00 to 02:00.
    </Alert>
  );
}
