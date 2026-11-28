import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

export function SessionBanner() {
  return (
    <div className="overflow-hidden rounded-lg border border-default bg-surface">
      <Alert
        layout="banner"
        variant="warning"
        actions={
          <Button variant="outline" size="sm">
            Stay signed in
          </Button>
        }
      >
        You will be signed out in 2 minutes. Unsaved changes will be lost.
      </Alert>
      <div className="grid gap-8 p-24">
        <h3 className="text-feature-bold text-primary">Register a dependant</h3>
        <p className="text-content-regular text-secondary">Step 2 of 3: identity documents</p>
      </div>
    </div>
  );
}
