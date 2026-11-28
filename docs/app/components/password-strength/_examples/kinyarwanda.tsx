"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";
import { PasswordStrength, type PasswordRule } from "@/registry/ui/password-strength";

export function KinyarwandaStrength() {
  const [password, setPassword] = React.useState("Umwana2026");
  const rules: PasswordRule[] = [
    { id: "length", label: "Nibura inyuguti umunani", test: (v) => v.length >= 8 },
    { id: "capital", label: "Inyuguti nkuru imwe", test: (v) => /\p{Lu}/u.test(v) },
    { id: "number", label: "Umubare umwe", test: (v) => /\d/.test(v) },
    { id: "symbol", label: "Ikimenyetso kimwe nka ! cyangwa #", test: (v) => /[^\p{L}\p{N}\s]/u.test(v) },
  ];
  return (
    <div className="flex flex-col gap-8">
      <Input label="Ijambobanga rishya" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="rw-rules" />
      <PasswordStrength
        id="rw-rules"
        value={password}
        rules={rules}
        text={{ title: "Ijambobanga ryawe rigomba kugira:", levels: { weak: "Ntirikomeye", fair: "Riringaniye", strong: "Rirakomeye" }, met: "byakozwe", notMet: "ntibirakorwa" }}
      />
    </div>
  );
}
