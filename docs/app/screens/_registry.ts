/* Every pattern's screens (app/components/<pattern>/_screens.ts), by pattern id: the one shared
   map. Adding a screen touches only that pattern's _screens.ts; adding a pattern, one line here. */
import type { ScreenMap } from "./_types";
import { SCREENS as appointmentBooking } from "../components/appointment-booking/_screens";
import { SCREENS as dashboard } from "../components/dashboard/_screens";
import { SCREENS as firstRun } from "../components/first-run/_screens";
import { SCREENS as listPage } from "../components/list-page/_screens";
import { SCREENS as longForm } from "../components/long-form/_screens";
import { SCREENS as monthlyDeclaration } from "../components/monthly-declaration/_screens";
import { SCREENS as paymentFlow } from "../components/payment-flow/_screens";
import { SCREENS as reconciliation } from "../components/reconciliation/_screens";
import { SCREENS as recordDetail } from "../components/record-detail/_screens";
import { SCREENS as reviewAndDecide } from "../components/review-and-decide/_screens";
import { SCREENS as settings } from "../components/settings/_screens";
import { SCREENS as singleTask } from "../components/single-task/_screens";
import { SCREENS as statements } from "../components/statements/_screens";
import { SCREENS as supportRecord } from "../components/support-record/_screens";
import { SCREENS as taskListHub } from "../components/task-list-hub/_screens";

export const SCREEN_REGISTRY: Record<string, ScreenMap> = {
  "appointment-booking": appointmentBooking,
  dashboard,
  "first-run": firstRun,
  "list-page": listPage,
  "long-form": longForm,
  "monthly-declaration": monthlyDeclaration,
  "payment-flow": paymentFlow,
  reconciliation,
  "record-detail": recordDetail,
  "review-and-decide": reviewAndDecide,
  settings,
  "single-task": singleTask,
  statements,
  "support-record": supportRecord,
  "task-list-hub": taskListHub,
};

/** The address of a screen: /screens/<pattern>/<example>. */
export const screenPath = (pattern: string, example: string) => `/screens/${pattern}/${example}`;
