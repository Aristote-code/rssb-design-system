import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { ClaimDeclaration } from "./_examples/hero";
import { Typed } from "./_examples/typed";
import { Preview } from "./_examples/preview";
import { States } from "./_examples/states";
import { EmployerDeclaration } from "./_examples/employer-declaration";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Signature pad" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "signature-pad", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { SignaturePad, type SignatureValue } from "@/components/ui/signature-pad";

export function SignClaim({ onSigned, error }: { onSigned: (v: SignatureValue) => void; error?: string }) {
  return (
    <SignaturePad
      label="Your signature"
      hint="By signing you confirm that the information in this claim is correct."
      onSignatureChange={onSigned}
      error={error}
      required
    />
  );
}`;

export default function SignaturePadPage() {
  const examples: ComponentExample[] = [
    { id: "typed", title: "Typed name", notes: ["Type is always there: the way to sign for anyone who cannot draw. The pad shows the name as the signature."], code: source("typed"), render: block("typed", "field", <Typed />) },
    { id: "preview", title: "The PNG", notes: ["onSignatureChange gives a PNG data URL, drawn again in dark ink on white so it prints the same from either theme."], code: source("preview"), render: block("preview", "field", <Preview />) },
    { id: "states", title: "Error and disabled", notes: ["The error replaces the hint and the pad draws border-error. A disabled pad says why in its hint."], code: source("states"), render: block("states", "field", <States />) },
    { id: "employer-declaration", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Employer: sign a declaration", notes: ["The confirmation, then the signature; both are checked on submit."], code: source("employer-declaration"), render: block("employer-declaration", "form", <EmployerDeclaration />) },
    { id: "translated", title: "Kinyarwanda", notes: ["Every word comes from text; the switch and Undo grow with it."], code: source("translated"), render: block("translated", "field", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="signature-pad"
      hero={{ code: source("hero"), render: block("hero", "field", <ClaimDeclaration />) }}
      usage={{
        path: "/app/claims/sign-claim.tsx",
        code: usageCode,
        intro: "Use a signature pad where a person signs a claim, a declaration or a medical form on screen. Keep the typed name option: it is how keyboard and screen reader users sign.",
        guidance: [
          "Say what signing confirms in the hint, in one sentence.",
          "Keep Type on: it is the accessible way to sign. Turn it off only when another way is on the same screen.",
          "Check the signature on submit and say \"Sign the declaration to send it\"; never disable the submit button.",
          "Store the PNG with who signed, when and on which device; the drawing alone is not proof of identity.",
          "Give the pad the width of the form; it keeps its 5:2 shape and redraws on resize.",
        ],
      }}
      examples={examples}
    />
  );
}
