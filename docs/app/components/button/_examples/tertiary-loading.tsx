import { Button } from "@/registry/ui/button";

export default function TertiaryLoading() {
  return (
    <>
      <Button variant="tertiary" size="sm" leadingIcon="refresh" loading>
        Load more
      </Button>
      <Button variant="tertiary" leadingIcon="refresh" loading>
        Load more
      </Button>
      <Button variant="tertiary" size="lg" leadingIcon="refresh" loading>
        Load more
      </Button>
    </>
  );
}
