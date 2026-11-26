import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

/* Show / Hide, their accessible names and the status come from FieldTextProvider, one per
   language, with the words from the translation files. */
const rw: Partial<FieldText> = {
  required: "(birakenewe)",
  optional: "(si ngombwa)",
  errorPrefix: "Ikosa:",
  show: "Erekana",
  hide: "Hisha",
  showPassword: "Erekana ijambobanga",
  hidePassword: "Hisha ijambobanga",
  passwordShown: "Ijambobanga ryawe riragaragara",
  passwordHidden: "Ijambobanga ryawe rirahishwe",
};
const fr: Partial<FieldText> = {
  required: "(obligatoire)",
  optional: "(facultatif)",
  errorPrefix: "Erreur :",
  show: "Afficher",
  hide: "Masquer",
  showPassword: "Afficher le mot de passe",
  hidePassword: "Masquer le mot de passe",
  passwordShown: "Votre mot de passe est affiché",
  passwordHidden: "Votre mot de passe est masqué",
};

export function PasswordInKinyarwandaAndFrench() {
  return (
    <div className="grid gap-24 sm:grid-cols-2">
      <FieldTextProvider text={rw}>
        <div lang="rw" className="min-w-0">
          <Input label="Ijambobanga" required type="password" name="passwordRw" autoComplete="current-password" defaultValue="Kigali2026" />
        </div>
      </FieldTextProvider>
      <FieldTextProvider text={fr}>
        <div lang="fr" className="min-w-0">
          <Input label="Mot de passe" required type="password" name="passwordFr" autoComplete="current-password" defaultValue="Kigali2026" />
        </div>
      </FieldTextProvider>
    </div>
  );
}
