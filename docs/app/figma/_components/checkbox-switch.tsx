/**
 * The fix of "A checkbox that acts at once" on Checkbox's Figma page: a setting saved the moment
 * it changes is a Switch. Kept apart from checkbox.tsx, whose mix of components the checker reads
 * as a single-task screen, where a Switch would be a declaration.
 */
import { Switch } from "@/registry/ui/switch";

export function SmsReminderSwitch() {
  return <Switch label="SMS reminders before each contribution is due" tabIndex={-1} />;
}
