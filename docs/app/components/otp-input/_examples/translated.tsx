"use client";

import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { OtpInput, OtpResend } from "@/registry/ui/otp-input";

/* One FieldTextProvider, from the product's translation files, translates the field's words and
   the code field's words, as it does for every RSSB form control. */
const words: Partial<FieldText> = {
  errorPrefix: "Erreur :",
  verifying: "Vérification du code",
  resendWait: "Vous pourrez demander un nouveau code dans {time}",
  resendInOneMinute: "Vous pourrez demander un nouveau code dans 1 minute",
  resendInThirtySeconds: "Vous pourrez demander un nouveau code dans 30 secondes",
  resendReady: "Vous pouvez demander un nouveau code",
  resendAction: "Envoyer un nouveau code",
  resendSent: "Nous vous avons envoyé un nouveau code",
};

/* Stands in for the RSSB service that sends the SMS. */
const sendCode = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function CodeInFrench() {
  return (
    <FieldTextProvider text={words}>
      <div lang="fr">
        <OtpInput
          label="Code de vérification"
          hint="Saisissez le code à 6 chiffres que nous avons envoyé par SMS au numéro se terminant par 4512"
          name="code"
          defaultValue="417690"
          error="Le code n'est pas correct. Vérifiez le SMS et réessayez"
          resend={<OtpResend wait={30} onResend={sendCode} />}
        />
      </div>
    </FieldTextProvider>
  );
}
