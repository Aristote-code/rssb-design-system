import type { ScreenMap } from "../../screens/_types";
import { MemberRecord } from "./_examples/desktop";
import { ClaimRecord } from "./_examples/phone";
import { EmployerAccount } from "./_examples/sections";

/* This pattern's examples as real product pages: /screens/record-detail/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "staff-member": { title: "A member's record", device: "desktop", variant: "staff", current: "members", trail: ["Kamikazi Eliane"], titled: true, Page: MemberRecord },
  "member-phone": { title: "One claim", device: "phone", variant: "member", current: "claims", trail: ["Maternity leave"], titled: true, Page: ClaimRecord },
  "employer-sections": { title: "An employer's account", device: "desktop", variant: "staff", current: "members", trail: ["Employers", "Umucyo Builders Ltd"], titled: true, Page: EmployerAccount },
};
