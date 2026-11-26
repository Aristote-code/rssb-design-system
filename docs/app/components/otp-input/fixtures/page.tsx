import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import { FieldTextProvider } from "@/registry/ui/field";
import { OtpInput, type OtpInputProps, type OtpInputSize } from "@/registry/ui/otp-input";
import "../states.css";
import { FxAutoCheck, FxResend, FxResendLong } from "./cases";

/**
 * Test fixture (not in the nav, not indexed): every OtpInput size x state x slot, one per
 * [data-case] cell, for tests/otp-input.test.mjs and review screenshots. Focus and hover are driven
 * by the test with a real keyboard and pointer; the forced rows draw them statically for screenshots.
 */
export const metadata: Metadata = { title: "OTP input fixtures", robots: { index: false } };

const SIZES: OtpInputSize[] = ["md", "lg"];
const STATES = ["empty", "typing", "filled", "verifying", "error", "disabled", "hover"] as const;
const LENGTHS = [4, 5, 6, 8] as const;

function stateProps(state: (typeof STATES)[number]): Partial<OtpInputProps> {
  switch (state) {
    case "typing":
      return { defaultValue: "417" };
    case "filled":
      return { defaultValue: "417698" };
    case "verifying":
      return { defaultValue: "417698", verifying: true };
    case "error":
      return { defaultValue: "417690", error: "The code is not correct. Check the SMS and try again" };
    case "disabled":
      return { disabled: true, hint: "You entered a wrong code 5 times. You can try again in 15 minutes." };
    default:
      return {};
  }
}

const link = "rounded-sm text-link underline hover:text-link-hover focus-visible:focus-ring";

export default function OtpInputFixtures() {
  return (
    <main id="main" className="flex flex-col gap-40 py-24">
      <h1 className="text-heading-4 text-primary">OTP input fixtures</h1>

      <section aria-label="Size parity" className="grid gap-16">
        {SIZES.map((s) => (
          <div key={s} data-case={`parity-${s}`} className="flex flex-wrap items-end gap-8">
            <OtpInput size={s} label="Verification code" name={`parity-${s}`} />
            <Button size={s}>Verify code</Button>
          </div>
        ))}
      </section>

      <section aria-label="Keyboard and wiring" data-case="wiring" className="grid gap-16">
        <OtpInput
          id="fx-otp"
          label="Verification code"
          hint="Enter the 6-digit code we sent to the number ending 4512"
          hintAction={
            <a id="fx-change" href="#fx-otp" className={link}>
              Change number
            </a>
          }
          name="code"
        />
        <OtpInput id="fx-error" label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" defaultValue="417690" error="The code is not correct. Check the SMS and try again" />
        <OtpInput id="fx-disabled" label="Verification code" disabled defaultValue="417" />
        <OtpInput id="fx-verifying" label="Verification code" verifying defaultValue="417698" />
        <OtpInput id="fx-hidden" label="Verification code" hideLabel hint="We sent a 6-digit code to the number ending 4512" />
        <OtpInput id="fx-alnum" label="Recovery code" length={8} charset="alphanumeric" size="md" />
        <div className="flex">
          <Button id="fx-after">Verify code</Button>
        </div>
      </section>

      <section aria-label="Auto-check" data-case="auto-check">
        <FxAutoCheck />
      </section>

      <section aria-label="Resend" data-case="resend" className="grid gap-24">
        <FxResend />
        <FxResendLong />
      </section>

      <section aria-label="Lengths" className="grid gap-16">
        {LENGTHS.map((n) => (
          <div key={n} data-case={`length-${n}`}>
            <OtpInput length={n} label={`${n}-digit code`} defaultValue={"41769825".slice(0, n - 1)} />
          </div>
        ))}
      </section>

      <section aria-label="Long translated hint" data-case="long-hint">
        <FieldTextProvider text={{ errorPrefix: "Erreur :", verifying: "Vérification du code" }}>
          <div lang="fr">
            <OtpInput
              id="fx-long"
              label="Code de vérification à usage unique envoyé par SMS au numéro de téléphone enregistré auprès de la RSSB"
              hint="Saisissez le code à 6 chiffres que nous avons envoyé par SMS au numéro de téléphone se terminant par 4512"
              hintAction={
                <a href="#fx-long" className={link}>
                  Changer de numéro
                </a>
              }
              error="Le code n'est pas correct. Vérifiez le SMS et réessayez"
              defaultValue="417690"
            />
          </div>
        </FieldTextProvider>
      </section>

      {SIZES.map((s) => (
        <section key={s} aria-label={`States at ${s}`} className="grid gap-24 sm:grid-cols-2">
          {STATES.map((state) => (
            <div
              key={state}
              data-case={`${s}-${state}`}
              data-force-otp={state === "typing" ? "focus" : state === "hover" ? "hover" : undefined}
              className="grid content-start gap-8"
            >
              <p className="text-caption-bold text-muted">
                {s} {state}
              </p>
              <OtpInput size={s} label="Verification code" hint="Enter the 6-digit code we sent to the number ending 4512" {...stateProps(state)} />
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
