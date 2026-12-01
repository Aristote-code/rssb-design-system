import type { ScreenMap } from "../../screens/_types";
import { CallCentreRecord } from "./_examples/desktop";
import { FieldRecordPhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/support-record/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "call-centre": { title: "Call-centre record", device: "desktop", variant: "staff", current: "members", trail: ["Kamikazi Eliane"], titled: true, Page: CallCentreRecord },
  "field-phone": { title: "A record in the field", device: "phone", variant: "staff", current: "members", trail: ["Kamikazi Eliane"], titled: true, Page: FieldRecordPhone },
};
