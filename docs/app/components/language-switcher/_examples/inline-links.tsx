"use client";

import { LanguageSwitcher } from "@/registry/ui/language-switcher";

export function InlineLinks() {
  return <LanguageSwitcher variant="inline" label="Pensions page language" value="en" getHref={(language) => `#${language}/pensions`} />;
}
