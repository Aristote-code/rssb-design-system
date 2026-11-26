import { Button } from "@/registry/ui/button";

export default function DestructiveConfirmLoading() {
  return (
    <>
      <Button variant="destructive-confirm" size="sm" leadingIcon="trash" loading>
        Delete claim
      </Button>
      <Button variant="destructive-confirm" leadingIcon="trash" loading>
        Delete claim
      </Button>
      <Button variant="destructive-confirm" size="lg" leadingIcon="trash" loading>
        Delete claim
      </Button>
    </>
  );
}
