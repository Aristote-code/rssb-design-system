import Link from "next/link";
import { getPrevNext } from "@/lib/nav";
import { getNav } from "@/lib/nav-server";
import { Button } from "@/registry/ui/button";

/**
 * Previous / next page links at the foot of the page: RSSB outline Buttons (md) as links, arrow
 * icon outside the title, at the two ends of the content column (Untitled C26). The accessible
 * name starts with the visible title and says the direction.
 */
export function PrevNext({ href }: { href: string }) {
  const { prev, next } = getPrevNext(getNav(), href);
  if (!prev && !next) return null;
  return (
    <nav aria-label="Previous and next pages" className="mt-56 flex flex-wrap items-center justify-between gap-16">
      {prev ? (
        <Button asChild variant="outline" leadingIcon="arrow-left">
          <Link href={prev.href} rel="prev" aria-label={`${prev.title}, previous page`}>
            {prev.title}
          </Link>
        </Button>
      ) : (
        <span />
      )}
      {next && (
        <Button asChild variant="outline" trailingIcon="arrow-right" className="ml-auto">
          <Link href={next.href} rel="next" aria-label={`${next.title}, next page`}>
            {next.title}
          </Link>
        </Button>
      )}
    </nav>
  );
}
