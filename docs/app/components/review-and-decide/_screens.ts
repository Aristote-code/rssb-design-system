import type { ScreenMap } from "../../screens/_types";
import { InjuryClaimReview } from "./_examples/desktop";
import { InvalidityReviewPhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/review-and-decide/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "maker-checker": { title: "Maker-checker review", device: "desktop", variant: "staff", current: "hazards", trail: ["Occupational hazards", "Occupational injury claim"], titled: true, Page: InjuryClaimReview },
  "officer-phone": { title: "A case below 1024,", device: "phone", variant: "staff", current: "queue", trail: ["Pension applications", "Invalidity pension"], titled: true, Page: InvalidityReviewPhone },
};
