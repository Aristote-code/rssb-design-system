import type { Metadata } from "next";
import { Stepper, type StepperStep } from "@/registry/ui/stepper";
import { DotsHarness } from "./dots-harness";
import { SelectHarness } from "./select-harness";

/** Test fixture (not in the nav, not indexed): every orientation x layout, every step status, descriptions, links and long labels, one per [data-case] cell. */
export const metadata: Metadata = { title: "Stepper fixtures", robots: { index: false } };

const STEPS: StepperStep[] = [
  { label: "Personal details", description: "Name, ID and contacts" },
  { label: "Employment", description: "Employers and dates" },
  { label: "Bank account", description: "Where we pay you" },
  { label: "Documents", description: "ID and certificates" },
  { label: "Review and submit", description: "Check and send" },
];
const PLAIN = STEPS.map(({ label }) => ({ label }));

export default function StepperFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1>Stepper fixtures</h1>
      <div className="grid gap-32">
        {(["vertical", "horizontal"] as const).map((orientation) =>
          (["full", "compact"] as const).map((layout) => (
            <div key={`${orientation}-${layout}`} data-case={`${orientation}-${layout}`}>
              <Stepper orientation={orientation} layout={layout} steps={STEPS} current={3} text={{ label: `${orientation} ${layout}` }} />
            </div>
          )),
        )}
        <div data-case="vertical-auto">
          <Stepper steps={PLAIN} current={2} text={{ label: "vertical auto" }} />
        </div>
        <div data-case="horizontal-auto">
          <Stepper orientation="horizontal" steps={PLAIN} current={2} text={{ label: "horizontal auto" }} />
        </div>
        <div data-case="first">
          <Stepper layout="full" steps={PLAIN} current={1} text={{ label: "first" }} />
        </div>
        <div data-case="last">
          <Stepper layout="full" steps={PLAIN} current={5} text={{ label: "last" }} />
        </div>
        <div data-case="links">
          <Stepper layout="full" steps={PLAIN.map((s, i) => ({ ...s, href: `#step-${i + 1}` }))} current={3} text={{ label: "links" }} />
        </div>
        <div data-case="out-of-order">
          <Stepper
            layout="full"
            steps={[
              { label: "Incident", status: "complete" },
              { label: "Witnesses", status: "upcoming" },
              { label: "Medical report", status: "complete" },
              { label: "Findings" },
            ]}
            current={4}
            text={{ label: "out of order" }}
          />
        </div>
        <div data-case="long" className="max-w-measure-narrow">
          <Stepper
            layout="full"
            lang="fr"
            steps={[
              { label: "Informations personnelles du demandeur", description: "Nom, numéro d'identification nationale et coordonnées" },
              { label: "Historique d'emploi et des cotisations", description: "Employeurs, dates d'entrée et de sortie" },
              { label: "Coordonnées bancaires pour le versement" },
            ]}
            current={2}
            text={{ label: "long", stepOf: (s, n) => `Étape ${s} sur ${n}`, complete: "Terminée", upcoming: "Pas commencée" }}
          />
        </div>
        <div data-case="long-horizontal">
          <Stepper
            orientation="horizontal"
            layout="full"
            lang="fr"
            steps={[
              { label: "Informations personnelles" },
              { label: "Historique d'emploi" },
              { label: "Coordonnées bancaires" },
              { label: "Vérification et envoi" },
            ]}
            current={2}
            text={{ label: "long horizontal" }}
          />
        </div>
        <SelectHarness />
      </div>
      <DotsHarness />
    </main>
  );
}
