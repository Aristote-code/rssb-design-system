import type { ScreenMap } from "../../screens/_types";
import { ClaimsPaidReport } from "./_examples/desktop";
import { MemberStatementPhone } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/statements/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "report": { title: "A report", device: "desktop", variant: "staff", current: "reports", trail: ["Medical claims paid"], Page: ClaimsPaidReport },
  "statement-phone": { title: "Pension statement", device: "phone", variant: "member", current: "payments", trail: ["Your pension statement"], Page: MemberStatementPhone },
};
