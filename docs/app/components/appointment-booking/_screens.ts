import type { ScreenMap } from "../../screens/_types";
import { MedicalBoardBooking } from "./_examples/desktop";
import { MemberBookingPhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/appointment-booking/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "officer": { title: "Booking an assessment for a member", device: "desktop", variant: "staff", current: "queue", trail: ["Pension applications", "INV-2026-0087", "Book a medical board assessment"], titled: true, measure: "form", Page: MedicalBoardBooking },
  "member-phone": { title: "Booking their own assessment", device: "phone", variant: "member", current: "claims", trail: ["Book your assessment"], titled: true, measure: "form", Page: MemberBookingPhone },
};
