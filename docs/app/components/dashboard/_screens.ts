import type { ScreenMap } from "../../screens/_types";
import { EmployerDashboard } from "./_examples/employer";
import { MemberHome } from "./_examples/member";
import { OfficerOverview } from "./_examples/staff";

/* This pattern's examples as real product pages: /screens/dashboard/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "employer": { title: "Dashboard", device: "desktop", variant: "employer", current: "dashboard", Page: EmployerDashboard },
  "member-phone": { title: "Home", device: "phone", variant: "member", current: "home", Page: MemberHome },
  "staff": { title: "Work overview", device: "desktop", variant: "staff", current: "dashboard", Page: OfficerOverview },
};
