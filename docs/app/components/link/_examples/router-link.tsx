import NextLink from "next/link";
import { Link } from "@/registry/ui/link";

export function RouterLink() {
  return (
    <Link asChild variant="standalone" arrow="forward">
      <NextLink href="#dependants">Manage dependants</NextLink>
    </Link>
  );
}
