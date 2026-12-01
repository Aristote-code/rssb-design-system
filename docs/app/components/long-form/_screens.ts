import type { ScreenMap } from "../../screens/_types";
import { InjuryInvestigation } from "./_examples/desktop";
import { EmployerRegistrationPhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/long-form/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "investigation": { title: "Injury investigation", device: "desktop", variant: "staff", current: "hazards", trail: ["Occupational hazards", "OH-2026-0412", "Accident investigation"], titled: true, measure: "form", Page: InjuryInvestigation },
  "employer-phone": { title: "Registration", device: "phone", variant: "employer", current: "dashboard", trail: ["Register your company"], titled: true, measure: "form", Page: EmployerRegistrationPhone },
};
