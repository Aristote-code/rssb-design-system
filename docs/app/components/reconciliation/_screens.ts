import type { ScreenMap } from "../../screens/_types";
import { DuplicateMember } from "./_examples/desktop";
import { SurvivorsComparePhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/reconciliation/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "duplicates": { title: "Resolving a duplicate member", device: "desktop", variant: "staff", current: "queue", trail: ["Possible duplicates", "Possible duplicate member"], titled: true, Page: DuplicateMember },
  "applicants-phone": { title: "Comparing two survivors' claims", device: "phone", variant: "staff", current: "queue", trail: ["Pension applications", "SRV-2026-0031", "Compare the two claims"], titled: true, Page: SurvivorsComparePhone },
};
