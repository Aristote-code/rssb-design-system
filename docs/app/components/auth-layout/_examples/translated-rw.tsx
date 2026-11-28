"use client";

import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";
import { Link } from "@/registry/ui/link";

/* Kinyarwanda. */
export function SignInKinyarwanda() {
  return (
    <div lang="rw">
      <AuthLayout titleAs="h2"
        logo={<img src="/rssb-logo.svg" alt="RSSB" />}
        language={<LanguageSwitcher trigger="outline" defaultValue="rw" setDocumentLang={false} />}
        title="Injira"
        description="Koresha nimero y'indangamuntu cyangwa nimero ya telefone."
        footer={
          <>
            Uri mushya muri RSSB? <Link href="#register">Fungura konti</Link>
          </>
        }
      >
        <Input required label="Nimero y'indangamuntu" inputMode="numeric" autoComplete="username" />
        <Input required label="Ijambo ry'ibanga" type="password" autoComplete="current-password" />
        <div className="flex justify-end">
          <Link href="#forgot">Wibagiwe ijambo ry'ibanga?</Link>
        </div>
        <Button className="w-full">Injira</Button>
      </AuthLayout>
    </div>
  );
}
