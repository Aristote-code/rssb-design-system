"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength, type PasswordRule } from "@/registry/ui/password-strength";

export function FrenchStrength() {
  const [password, setPassword] = React.useState("Abc");
  const rules: PasswordRule[] = [
    { id: "length", label: "Au moins 8 caractères", test: (v) => v.length >= 8 },
    { id: "capital", label: "Une lettre majuscule", test: (v) => /\p{Lu}/u.test(v) },
    { id: "number", label: "Un chiffre", test: (v) => /\d/.test(v) },
    { id: "symbol", label: "Un symbole, par exemple ! ou #", test: (v) => /[^\p{L}\p{N}\s]/u.test(v) },
  ];
  return (
    <div className="flex flex-col gap-8">
      <Input label="Nouveau mot de passe" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="fr-rules" />
      <PasswordStrength
        id="fr-rules"
        value={password}
        rules={rules}
        text={{ title: "Votre mot de passe doit contenir :", levels: { weak: "Faible", fair: "Moyen", strong: "Fort" }, announce: (l) => `Force du mot de passe : ${l}`, met: "fait", notMet: "pas encore fait" }}
      />
    </div>
  );
}
