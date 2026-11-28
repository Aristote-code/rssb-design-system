import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { EmployerSignIn } from "./_examples/employer-sign-in";
import { ForgotPassword } from "./_examples/forgot-password";
import { SignIn } from "./_examples/hero";
import { Locked } from "./_examples/locked";
import { PasswordChanged } from "./_examples/password-changed";
import { SignInError } from "./_examples/sign-in-error";
import { VerifyFrench } from "./_examples/translated-fr";
import { SignInKinyarwanda } from "./_examples/translated-rw";
import { VerifyCode } from "./_examples/verify-code";

export const metadata: Metadata = { title: "Sign-in pages" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "auth-layout", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = "import { AuthLayout } from \"@/components/ui/auth-layout\";\nimport { Button } from \"@/components/ui/button\";\nimport { Input } from \"@/components/ui/input\";\nimport { LanguageSwitcher } from \"@/components/ui/language-switcher\";\n\nexport default function SignInPage() {\n  return (\n    <main>\n      <AuthLayout logo={<img src=\"/rssb-logo.svg\" alt=\"RSSB\" />} language={<LanguageSwitcher trigger=\"outline\" />} title=\"Sign in\">\n        <Input required label=\"National ID\" inputMode=\"numeric\" autoComplete=\"username\" />\n        <Input required label=\"Password\" type=\"password\" autoComplete=\"current-password\" />\n        <Button type=\"submit\" className=\"w-full\">Sign in</Button>\n      </AuthLayout>\n    </main>\n  );\n}";

export default function AuthLayoutPage() {
  const examples: ComponentExample[] = [
    { id: "forgot-password", title: "Forgot password", notes: ["One field and one Button; the footer goes back to sign in."], code: source("forgot-password"), render: block("forgot-password", "full", <ForgotPassword />) },
    { id: "verify-code", title: "Verify the code", notes: ["A FeaturedIcon over the title, the OtpInput with its resend timer, then Verify. The description says where the code went."], code: source("verify-code"), render: block("verify-code", "full", <VerifyCode />) },
    { id: "sign-in-error", title: "Sign-in failed", notes: ["An error Alert above the fields says the National ID or password is wrong, never which one, and how many tries are left. The ID stays; the password clears."], code: source("sign-in-error"), render: block("sign-in-error", "full", <SignInError />) },
    { id: "locked", title: "Locked account", notes: ["The form is replaced by the state: until when, and the way out (Reset password). A help line under the card."], code: source("locked"), render: block("locked", "full", <Locked />) },
    { id: "password-changed", title: "Password changed", notes: ["The end of a reset: a success icon and one Button."], code: source("password-changed"), render: block("password-changed", "full", <PasswordChanged />) },
    { id: "employer-sign-in", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Employer portal", notes: ["Employers sign in with their employer number and email; the footer leads to company registration."], code: source("employer-sign-in"), render: block("employer-sign-in", "full", <EmployerSignIn />) },
    { id: "translated-rw", title: "Kinyarwanda", notes: ["Kinyarwanda is the first language in the switcher; the longer link text stays on one line at 390."], code: source("translated-rw"), render: block("translated-rw", "full", <SignInKinyarwanda />) },
    { id: "translated-fr", title: "French", notes: ["The verify page in French, with the OtpInput's own words from the translation files."], code: source("translated-fr"), render: block("translated-fr", "full", <VerifyFrench />) },
  ];

  return (
    <ComponentDocPage
      id="auth-layout"
      hero={{ code: source("hero"), render: block("hero", "full", <SignIn />) }}
      usage={{
        path: "/app/(auth)/sign-in/page.tsx",
        code: usageCode,
        intro: "Use the sign-in layout for every page before someone is signed in: sign in, forgot password, verify a code, a locked account. One card, one task, the language switcher first.",
        guidance: ["One task per page and one primary Button, full width, at the end of the form.", "Accept what people have in hand: National ID or phone number; say which in the description.", "A failed sign-in never says which field was wrong; say how many tries are left.", "A locked account says until when and gives the way out; never a disabled form.", "Set autocomplete on every field (username, current-password, one-time-code)."],
      }}
      examples={examples}
    />
  );
}
