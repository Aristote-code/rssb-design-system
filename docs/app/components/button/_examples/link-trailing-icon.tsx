import { Button } from "@/registry/ui/button";

export default function LinkTrailingIcon() {
  return (
    <Button asChild variant="link" trailingIcon="arrow-right">
      <a href="#link-trailing-icon">View all contributions</a>
    </Button>
  );
}
