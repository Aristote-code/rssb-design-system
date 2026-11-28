import type { Metadata } from "next";
import { SignIn } from "../_examples/hero";
import { Locked } from "../_examples/locked";
import { SignInError } from "../_examples/sign-in-error";
import { VerifyFrench } from "../_examples/translated-fr";
import { SignInKinyarwanda } from "../_examples/translated-rw";
import { VerifyCode } from "../_examples/verify-code";

/** Test fixture (not in the nav, not indexed): sign in, verify, error, locked, Kinyarwanda and French, one per [data-case] cell, for tests/auth-layout.test.mjs. */
export const metadata: Metadata = { title: "Sign-in page fixtures", robots: { index: false } };

export default function AuthLayoutFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <p className="m-0 text-feature-bold text-primary">Sign-in page fixtures</p>
      <div data-case="sign-in"><SignIn /></div>
      <div data-case="verify"><VerifyCode /></div>
      <div data-case="error"><SignInError /></div>
      <div data-case="locked"><Locked /></div>
      <div data-case="rw"><SignInKinyarwanda /></div>
      <div data-case="fr"><VerifyFrench /></div>
    </main>
  );
}
