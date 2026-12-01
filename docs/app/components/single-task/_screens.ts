import type { ScreenMap } from "../../screens/_types";
import { LifeCertificate } from "./_examples/desktop";
import { LifeCertificatePhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/single-task/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "pensioner": { title: "Life certificate", device: "desktop", variant: "member", current: "home", trail: ["Send your life certificate"], titled: true, measure: "form", Page: LifeCertificate },
  "pensioner-phone": { title: "The same task in Kinyarwanda", device: "phone", variant: "member", current: "home", trail: ["Ohereza icyemezo cy'uko uriho"], trailLang: "rw", titled: true, measure: "form", Page: LifeCertificatePhone },
};
