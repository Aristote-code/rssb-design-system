import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { BasicStrength } from "./_examples/basic";
import { ChangePassword } from "./_examples/change-password";
import { FairPassword } from "./_examples/fair";
import { FrenchStrength } from "./_examples/french";
import { NewPassword } from "./_examples/hero";
import { KinyarwandaStrength } from "./_examples/kinyarwanda";
import { ServerLevel } from "./_examples/level";
import { PinRules } from "./_examples/pin";
import { StaffRules } from "./_examples/rules";
import { SetPassword } from "./_examples/set-password";
import { StrongPassword } from "./_examples/strong";
import { WeakPassword } from "./_examples/weak";

export const metadata: Metadata = { title: "Password strength" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "password-strength", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  {
    "name": "PasswordRule",
    "kind": "type",
    "what": "id, label and test(password) for one rule of the checklist."
  },
  {
    "name": "defaultPasswordRules",
    "kind": "const",
    "what": "At least 8 characters, a capital letter, a number, a symbol."
  },
  {
    "name": "passwordLevel",
    "kind": "function",
    "what": "passwordLevel(password, rules) gives weak, fair, strong, or null when empty: every rule met is strong, half or more fair."
  },
  {
    "name": "PasswordStrengthText",
    "kind": "type",
    "what": "title, levels, announce, met, notMet. defaultPasswordStrengthText is the English."
  }
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of password-strength.tsx"
      columns={[
        { label: "Export", width: "28%" },
        { label: "Kind", width: "14%" },
        { label: "What it is", width: "58%" },
      ]}
      rows={PARTS.map((p) => ({
        key: p.name,
        cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
      }))}
    />
  );
}

const usageCode = "import * as React from \"react\";\nimport { Input } from \"@/components/ui/input\";\nimport { PasswordStrength } from \"@/components/ui/password-strength\";\n\nexport function NewPassword() {\n  const [password, setPassword] = React.useState(\"\");\n  return (\n    <div className=\"flex flex-col gap-8\">\n      <Input label=\"New password\" type=\"password\" autoComplete=\"new-password\" required value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby=\"password-rules\" />\n      <PasswordStrength id=\"password-rules\" value={password} />\n    </div>\n  );\n}";

export default function PasswordStrengthPage() {
  const examples: ComponentExample[] = [
    {
      id: "basic",
      title: "Basic",
      notes: ["Under an Input type=\"password\", space-8 apart. Before anything is typed the meter is empty and every rule shows a close-circle."],
      a11y: "The Input's aria-describedby names the checklist, so each rule is read with \"done\" or \"not done yet\"; the new strength is announced once typing pauses.",
      code: source("basic"),
      render: (
        <ExampleWidth id="basic" width="field">
          <BasicStrength />
        </ExampleWidth>
      ),
    },
    {
      id: "weak",
      title: "Weak",
      notes: ["Fewer than half the rules met: one bar and \"Weak\" in the error colour."],
      code: source("weak"),
      render: (
        <ExampleWidth id="weak" width="field">
          <WeakPassword />
        </ExampleWidth>
      ),
    },
    {
      id: "fair",
      title: "Fair",
      notes: ["Half the rules or more: two bars and \"Fair\" in the warning colour."],
      code: source("fair"),
      render: (
        <ExampleWidth id="fair" width="field">
          <FairPassword />
        </ExampleWidth>
      ),
    },
    {
      id: "strong",
      title: "Strong",
      notes: ["Every rule met: three bars, \"Strong\" in the success colour, and every rule ticked."],
      code: source("strong"),
      render: (
        <ExampleWidth id="strong" width="field">
          <StrongPassword />
        </ExampleWidth>
      ),
    },
    {
      id: "rules",
      title: "Your own rules",
      notes: ["rules replaces the checklist. Staff accounts need 12 characters and no part of the email."],
      code: source("rules"),
      render: (
        <ExampleWidth id="rules" width="field">
          <StaffRules />
        </ExampleWidth>
      ),
    },
    {
      id: "level",
      title: "Level from your own check",
      notes: ["level sets the meter from the product's own strength check (a server score) while the checklist still shows the rules."],
      code: source("level"),
      render: (
        <ExampleWidth id="level" width="field">
          <ServerLevel />
        </ExampleWidth>
      ),
    },
    {
      id: "pin",
      title: "Checklist only",
      notes: ["hideMeter keeps the checklist without the meter: a mobile PIN, where strength is a rule, not a scale."],
      code: source("pin"),
      render: (
        <ExampleWidth id="pin" width="field">
          <PinRules />
        </ExampleWidth>
      ),
    },
    {
      id: "set-password",
      title: "Member: set a password",
      section: {"id": "in-screens", "title": "In RSSB screens"},
      notes: ["Create an account: the new password with its checklist, then Confirm password. Continue checks both on submit."],
      code: source("set-password"),
      render: (
        <ExampleWidth id="set-password" width="field">
          <SetPassword />
        </ExampleWidth>
      ),
    },
    {
      id: "change-password",
      title: "Employer: change password",
      notes: ["The current password first, without a checklist; the checklist only under the new one."],
      code: source("change-password"),
      render: (
        <ExampleWidth id="change-password" width="field">
          <ChangePassword />
        </ExampleWidth>
      ),
    },
    {
      id: "french",
      title: "French",
      notes: ["text translates the line, the strength words and what screen readers hear; pass translated rules with rules."],
      code: source("french"),
      render: (
        <ExampleWidth id="french" width="field">
          <FrenchStrength />
        </ExampleWidth>
      ),
    },
    {
      id: "kinyarwanda",
      title: "Kinyarwanda",
      notes: ["Long rules wrap under their icon."],
      code: source("kinyarwanda"),
      render: (
        <ExampleWidth id="kinyarwanda" width="field">
          <KinyarwandaStrength />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="password-strength"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="field">
            <NewPassword />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/account/new-password.tsx",
        code: usageCode,
        intro: <>The meter and the rules checklist under a new password. Put it 8 under an <Code>Input type="password"</Code>, give it an <Code>id</Code> and name that id in the Input's <Code>aria-describedby</Code>.</>,
        guidance: [
          "Only under a new password (create, reset, change), never under a sign-in password.",
          "Show every rule from the start, so people know them before they type; never reveal them one by one.",
          "The rules must match the server's: pass the same list with rules. Keep them few (four at most) and short.",
          "Strength is said in words (Weak, Fair, Strong) as well as bars; never colour alone.",
          "Leave the Input's own hint out: the checklist is its description. Its error, on submit, says what is still missing.",
          "Never block typing or paste in the password field; the checklist guides, the submit check decides."
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
