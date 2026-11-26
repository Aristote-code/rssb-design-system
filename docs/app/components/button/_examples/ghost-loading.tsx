import { Button } from "@/registry/ui/button";

export default function GhostLoading() {
  return (
    <>
      <Button variant="ghost" size="sm" leadingIcon="refresh" loading>
        Refresh
      </Button>
      <Button variant="ghost" leadingIcon="refresh" loading>
        Refresh
      </Button>
      <Button variant="ghost" size="lg" leadingIcon="refresh" loading>
        Refresh
      </Button>
    </>
  );
}
