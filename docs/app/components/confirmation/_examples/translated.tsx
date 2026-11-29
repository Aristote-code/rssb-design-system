import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";

export function ConfirmationRw() {
  return (
    <div lang="rw">
      <Confirmation
        titleAs="h2"
        title="Ikirego cyoherejwe"
        description="Twakiriye ikirego cyawe cyo gusubizwa amafaranga y'ubuvuzi. Tuzagusubiza kuri SMS mu minsi 10 y'akazi."
        reference="CLM-2026-0142"
        text={{ reference: "Nimero y'ikirego", nextSteps: "Ibikurikiraho", copy: "Koporora", copied: "Byakoporowe" }}
        nextSteps={["Umukozi ushinzwe ibirego asuzuma inyemezabuguzi yawe.", "Nibyemezwa, tuzohereza amafaranga kuri konti yawe ya banki mu minsi 5."]}
        actions={
          <Button asChild>
            <a href="#ibirego">Jya ku birego byanjye</a>
          </Button>
        }
      />
    </div>
  );
}
