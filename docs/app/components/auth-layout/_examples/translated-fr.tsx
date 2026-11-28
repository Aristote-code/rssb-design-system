"use client";

import { AuthLayout } from "@/registry/ui/auth-layout";
import { Button } from "@/registry/ui/button";
import { FieldTextProvider } from "@/registry/ui/field";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";
import { Link } from "@/registry/ui/link";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* The OtpInput's own words, from the translation files. */
const frText = {
  resendWait: "Vous pourrez demander un nouveau code dans {time}",
  resendInOneMinute: "Vous pourrez demander un nouveau code dans 1 minute",
  resendInThirtySeconds: "Vous pourrez demander un nouveau code dans 30 secondes",
  resendReady: "Vous pouvez demander un nouveau code",
  resendAction: "Envoyer un nouveau code",
  resendSent: "Nous vous avons envoyé un nouveau code",
};

/* French: the verify page. */
export function VerifyFrench() {
  return (
    <div lang="fr">
      <AuthLayout titleAs="h2"
        logo={<img src="/rssb-logo.svg" alt="RSSB" />}
        language={<LanguageSwitcher trigger="outline" defaultValue="fr" setDocumentLang={false} />}
        title="Saisissez le code"
        description="Nous avons envoyé un code à 6 chiffres au numéro se terminant par 4512."
        footer={<Link href="#sign-in" arrow="back">Retour à la connexion</Link>}
      >
        <FieldTextProvider text={frText}>
          <OtpInput label="Code de vérification" hideLabel name="code" resend={<OtpResend wait={45} onResend={() => {}} />} />
        </FieldTextProvider>
        <Button className="w-full">Vérifier</Button>
      </AuthLayout>
    </div>
  );
}
