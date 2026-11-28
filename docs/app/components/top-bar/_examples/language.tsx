"use client";

import { useState } from "react";
import { TopBar, TopBarLanguage } from "@/registry/ui/top-bar";

const TITLES: Record<string, string> = { rw: "Imisanzu", en: "Contributions", fr: "Cotisations" };

export function Language() {
  const [language, setLanguage] = useState("rw");
  return (
    <TopBar titleAs="p" title={<span lang={language}>{TITLES[language]}</span>}>
      <TopBarLanguage value={language} onValueChange={setLanguage} />
    </TopBar>
  );
}
