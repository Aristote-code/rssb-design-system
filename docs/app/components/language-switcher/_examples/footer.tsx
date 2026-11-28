"use client";

import { LanguageSwitcher } from "@/registry/ui/language-switcher";
import { Link } from "@/registry/ui/link";

export function PublicFooter() {
  return (
    <footer className="flex w-full flex-col gap-16 border-0 border-t border-solid border-default bg-surface px-16 py-24 sm:flex-row sm:items-center sm:justify-between">
      <ul className="m-0 flex list-none flex-wrap gap-16 p-0">
        <li>
          <Link href="#contact" variant="standalone" size="sm">
            Contact us
          </Link>
        </li>
        <li>
          <Link href="#privacy" variant="standalone" size="sm">
            Privacy
          </Link>
        </li>
      </ul>
      <LanguageSwitcher variant="inline" label="Site language" value="fr" getHref={(language) => `#${language}/`} />
    </footer>
  );
}
