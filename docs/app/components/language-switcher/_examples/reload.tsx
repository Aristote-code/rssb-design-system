"use client";

import { LanguageSwitcher } from "@/registry/ui/language-switcher";

export function ReloadInLanguage() {
  return (
    <LanguageSwitcher
      variant="inline"
      defaultValue="en"
      setDocumentLang={false}
      onValueChange={(language) => {
        document.cookie = `rssb-lang=${language}; path=/; max-age=31536000`;
      }}
    />
  );
}
