"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { FormWizard } from "@/registry/ui/form-wizard";
import { Input } from "@/registry/ui/input";

const steps = [{ label: "Umwirondoro" }, { label: "Akazi wakoze" }, { label: "Konti yo kwishyurirwaho" }, { label: "Suzuma wohereze" }];

/* Kinyarwanda: longer labels wrap in the rail; the compact Stepper takes over below 640. */
export function Translated() {
  return (
    <div lang="rw">
      <FormWizard
        title="Gusaba pansiyo"
        steps={steps}
        current={1}
        stepTitle="Umwirondoro"
        stepperText={{ label: "Intambwe zo gusaba pansiyo", stepOf: (s, n) => `Intambwe ya ${s} kuri ${n}`, complete: "Byarangiye", upcoming: "Ntibiratangira" }}
        saveExit={<Button variant="tertiary" leadingIcon="save-2">Bika usohoke</Button>}
        footer={
          <ActionFooter position="sticky">
            <Button trailingIcon="arrow-right">Komeza</Button>
          </ActionFooter>
        }
      >
        <Input required label="Amazina yombi" defaultValue="Kamikazi Eliane" />
        <Input required label="Nimero y'indangamuntu" defaultValue="1195880023450022" inputMode="numeric" />
      </FormWizard>
    </div>
  );
}
