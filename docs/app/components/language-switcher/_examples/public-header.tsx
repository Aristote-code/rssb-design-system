"use client";

import { Button } from "@/registry/ui/button";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";

export function PublicHeader() {
  return (
    <header className="flex w-full flex-wrap items-center gap-12 border-0 border-b border-solid border-default bg-surface px-16 py-12">
      <p className="m-0 flex-1 text-content-bold text-primary">RSSB</p>
      <LanguageSwitcher defaultValue="rw" />
      <Button variant="primary" size="md">
        Injira
      </Button>
    </header>
  );
}
