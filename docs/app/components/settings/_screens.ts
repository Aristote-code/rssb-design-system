import type { ScreenMap } from "../../screens/_types";
import { MemberSettings } from "./_examples/member";
import { SettingsPhoneRw } from "./_examples/phone";

/* This pattern's examples as real product pages: /screens/settings/<id>, the id of the example on the docs page. */
export const SCREENS: ScreenMap = {
  "member": { title: "Settings", device: "desktop", variant: "member", current: "profile", trail: ["Settings"], measure: "form", Page: MemberSettings },
  "member-phone": { title: "Messages", device: "phone", variant: "member", current: "profile", trail: ["Igenamiterere"], trailLang: "rw", measure: "form", Page: SettingsPhoneRw },
};
