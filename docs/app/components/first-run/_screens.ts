import type { ScreenMap } from "../../screens/_types";
import { NoEmployeesYet } from "./_examples/employer";
import { NoClaimsYet } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/first-run/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "employer": { title: "No employees yet", device: "desktop", variant: "employer", current: "employees", Page: NoEmployeesYet },
  "member-phone": { title: "No claims yet", device: "phone", variant: "member", current: "claims", Page: NoClaimsYet },
};
