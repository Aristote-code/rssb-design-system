"use client";

import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";

export function SignInLanguages() {
  return (
    <div className="flex w-full flex-col gap-24 rounded-lg border border-solid border-default bg-surface p-24">
      <div className="flex flex-col gap-4">
        <h2 className="m-0 text-feature-bold text-primary">Sign in</h2>
        <p className="m-0 text-content-regular text-secondary">Use your RSSB number or national ID.</p>
      </div>
      <Input label="RSSB number or national ID" required autoComplete="username" />
      <Button variant="primary" size="lg" className="w-full">
        Continue
      </Button>
      <LanguageSwitcher variant="inline" label="Sign-in language" defaultValue="en" className="justify-center" />
    </div>
  );
}
