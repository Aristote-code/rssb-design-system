"use client";

import { useState } from "react";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";

const GREETING: Record<string, string> = {
  rw: "Murakaza neza kuri RSSB",
  en: "Welcome to RSSB",
  fr: "Bienvenue à la RSSB",
};

export function SavedLanguage() {
  const [language, setLanguage] = useState("rw");
  return (
    <div className="flex flex-col items-start gap-12">
      <LanguageSwitcher value={language} onValueChange={setLanguage} trigger="outline" />
      <p lang={language} className="m-0 text-content-regular text-primary">
        {GREETING[language]}
      </p>
    </div>
  );
}
