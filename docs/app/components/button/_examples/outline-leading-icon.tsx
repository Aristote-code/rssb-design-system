import { Button } from "@/registry/ui/button";

export default function OutlineLeadingIcon() {
  return (
    <>
      <Button variant="outline" size="sm" leadingIcon="document-download">
        Download statement
      </Button>
      <Button variant="outline" leadingIcon="document-download">
        Download statement
      </Button>
      <Button variant="outline" size="lg" leadingIcon="document-download">
        Download statement
      </Button>
    </>
  );
}
