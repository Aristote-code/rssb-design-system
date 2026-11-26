import Link from "next/link";
import { Button } from "@/registry/ui/button";

export default function AsLink() {
  return (
    <div className="flex flex-wrap gap-8">
      <Button asChild variant="outline" trailingIcon="arrow-right">
        <Link href="#as-link">View claims</Link>
      </Button>
      <Button asChild leadingIcon="add">
        <Link href="#as-link">Start a claim</Link>
      </Button>
    </div>
  );
}
