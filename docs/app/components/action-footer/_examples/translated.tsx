import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";

/* Kinyarwanda labels are longer; on a phone each Button takes the full width. */
export function TranslatedFooter() {
  return (
    <ActionFooter
      lang="rw"
      start={
        <Button variant="tertiary" leadingIcon="save-2">
          Bika by'agateganyo
        </Button>
      }
    >
      <Button variant="outline">Hagarika</Button>
      <Button>Ohereza ikirego</Button>
    </ActionFooter>
  );
}
