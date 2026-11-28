"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength } from "@/registry/ui/password-strength";

/** Test fixture body for tests/password-strength.test.mjs: a live pair, each level, a server level, checklist only, French. */
export function PasswordStrengthCases() {
  const [password, setPassword] = React.useState("");
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
      <h1 className="text-heading-4">Password strength fixtures</h1>
      <div className="grid max-w-measure-narrow gap-24">
        <div data-case="main" className="flex flex-col gap-8">
          <Input label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="main-rules" />
          <PasswordStrength id="main-rules" value={password} />
        </div>
        <div data-case="weak">
          <PasswordStrength value="umwana" />
        </div>
        <div data-case="fair">
          <PasswordStrength value="Umwana2026" />
        </div>
        <div data-case="strong">
          <PasswordStrength value="Umwana#2026" />
        </div>
        <div data-case="level">
          <PasswordStrength value="Umwana#2026" level="fair" />
        </div>
        <div data-case="no-meter">
          <PasswordStrength value="12" hideMeter rules={[{ id: "digits", label: "Exactly 5 digits", test: (v) => /^\d{5}$/.test(v) }]} />
        </div>
        <div data-case="fr">
          <PasswordStrength value="Abc" text={{ title: "Votre mot de passe doit contenir :", levels: { weak: "Faible", fair: "Moyen", strong: "Fort" } }} rules={[{ id: "length", label: "Au moins 8 caractères, dont des lettres majuscules et minuscules", test: (v) => v.length >= 8 }]} />
        </div>
      </div>
    </main>
  );
}
