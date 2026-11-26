import { Button } from "@/registry/ui/button";

export default function SecondaryLoading() {
  return (
    <>
      <Button variant="secondary" size="sm" leadingIcon="save-2" loading>
        Save draft
      </Button>
      <Button variant="secondary" leadingIcon="save-2" loading>
        Save draft
      </Button>
      <Button variant="secondary" size="lg" leadingIcon="save-2" loading>
        Save draft
      </Button>
    </>
  );
}
