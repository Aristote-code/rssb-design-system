import type { ScreenMap } from "../../screens/_types";
import { NovemberDeclaration } from "./_examples/desktop";
import { DeclarationFixPhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/monthly-declaration/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "employer": { title: "Declaring November", device: "desktop", variant: "employer", current: "declarations", trail: ["November 2026 declaration"], titled: true, measure: "form", Page: NovemberDeclaration },
  "fix-phone": { title: "The Fix errors step", device: "phone", variant: "employer", current: "declarations", trail: ["November 2026 declaration"], titled: true, measure: "form", Page: DeclarationFixPhone },
};
