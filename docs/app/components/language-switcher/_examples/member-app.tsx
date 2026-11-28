"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";

const WORDS: Record<string, { title: string; body: string; cta: string }> = {
  rw: { title: "Ubwiteganyirize bwawe mu ntoki zawe", body: "Reba imisanzu yawe, saba serivisi kandi ukurikirane ubusabe bwawe.", cta: "Tangira" },
  en: { title: "Your social security in your hands", body: "See your contributions, apply for benefits and follow your requests.", cta: "Get started" },
  fr: { title: "Votre sécurité sociale entre vos mains", body: "Consultez vos cotisations, demandez des prestations et suivez vos demandes.", cta: "Commencer" },
};

export function MemberWelcome() {
  const [language, setLanguage] = useState("rw");
  const w = WORDS[language];
  return (
    <div lang={language} className="flex w-full flex-col items-center gap-24 rounded-xl border border-solid border-default bg-surface px-24 py-32 text-center">
      <LanguageSwitcher variant="inline" label="App language" value={language} onValueChange={setLanguage} />
      <span className="flex text-icon-brand">
        <Icon name="shield-tick" size={24} variant="bulk" />
      </span>
      <div className="flex flex-col gap-8">
        <h2 className="m-0 text-feature-bold text-primary">{w.title}</h2>
        <p className="m-0 text-content-regular text-secondary">{w.body}</p>
      </div>
      <Button variant="primary" size="lg" className="w-full">
        {w.cta}
      </Button>
    </div>
  );
}
