import type { ScreenMap } from "../../screens/_types";
import { EmployerRegistrationHub } from "./_examples/desktop";
import { EjoHezaJoinPhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/task-list-hub/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "employer": { title: "Registration hub", device: "desktop", variant: "employer", current: "dashboard", trail: ["Register your company"], titled: true, measure: "form", Page: EmployerRegistrationHub },
  "member-phone": { title: "Joining Ejo Heza in Kinyarwanda", device: "phone", variant: "member", current: "home", trail: ["Iyandikishe muri Ejo Heza"], trailLang: "rw", titled: true, measure: "form", Page: EjoHezaJoinPhone },
};
