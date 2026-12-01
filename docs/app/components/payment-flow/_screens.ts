import type { ScreenMap } from "../../screens/_types";
import { PayContributions } from "./_examples/desktop";
import { EjoHezaTopUpPhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/payment-flow/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "employer": { title: "Paying contributions", device: "desktop", variant: "employer", current: "payments", trail: ["Pay November contributions"], titled: true, measure: "form", Page: PayContributions },
  "member-phone": { title: "Saving in Ejo Heza", device: "phone", variant: "member", current: "home", trail: ["Save in Ejo Heza"], titled: true, measure: "form", Page: EjoHezaTopUpPhone },
};
