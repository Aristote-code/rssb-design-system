import { Button } from "@/registry/ui/button";

export default function OutlineLoading() {
  return (
    <>
      <Button variant="outline" size="sm" leadingIcon="document-download" loading>
        Download statement
      </Button>
      <Button variant="outline" leadingIcon="document-download" loading>
        Download statement
      </Button>
      <Button variant="outline" size="lg" leadingIcon="document-download" loading>
        Download statement
      </Button>
    </>
  );
}
