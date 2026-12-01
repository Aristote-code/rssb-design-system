import type { ScreenMap } from "../../screens/_types";
import { PensionApplications } from "./_examples/desktop";
import { MyClaims } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/list-page/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "staff-queue": { title: "Pension applications", device: "desktop", variant: "staff", current: "queue", Page: PensionApplications },
  "member-phone": { title: "My claims", device: "phone", variant: "member", current: "claims", Page: MyClaims },
};
