"use client";

import { LanguageSwitcher } from "@/registry/ui/language-switcher";

const LANGUAGES = [
  { value: "rw", label: "Kinyarwanda", short: "RW" },
  { value: "en", label: "English", short: "EN" },
];

export function TwoLanguages() {
  return <LanguageSwitcher variant="inline" label="Display language" languages={LANGUAGES} defaultValue="rw" />;
}
