import type { Metadata } from "next";
import { ProgressBar } from "@/registry/ui/progress-bar";
import { StatusHarness } from "./status-harness";

/** Test fixture (not in the nav, not indexed): every size x tone, with and without a hint, one per [data-case] cell. */
export const metadata: Metadata = { title: "Progress bar fixtures", robots: { index: false } };

const SIZES = ["sm", "md"] as const;
const CASES = [
  { tone: "primary", value: 64, hint: "About 15 seconds left" },
  { tone: "success", value: 100, hint: "Uploaded" },
  { tone: "error", value: 38, hint: "The file is larger than 5 MB. Choose a smaller file" },
] as const;

export default function ProgressBarFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1>Progress bar fixtures</h1>
      <div className="grid max-w-measure-narrow gap-24">
        {SIZES.map((size) =>
          CASES.map((c) => (
            <div key={`${size}-${c.tone}`} data-case={`${size}-${c.tone}`}>
              <ProgressBar size={size} tone={c.tone} value={c.value} label="payslip.pdf" hint={c.hint} />
            </div>
          )),
        )}
        <div data-case="no-hint">
          <ProgressBar label="Sending your declaration" value={20} />
        </div>
        <div data-case="steps">
          <ProgressBar label="Uploading claim attachments" value={66.7} valueText="2 of 3 files" />
        </div>
        <div data-case="clamp-low">
          <ProgressBar label="Below zero" value={-5} />
        </div>
        <div data-case="clamp-high">
          <ProgressBar label="Above a hundred" value={150} />
        </div>
        <div data-case="long">
          <ProgressBar lang="fr" label="Téléversement du certificat médical pour votre demande de congé de maternité" value={52} hint="Environ 20 secondes restantes" />
        </div>
      </div>
      <StatusHarness />
    </main>
  );
}
