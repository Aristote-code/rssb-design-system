import { Field } from "@/registry/ui/field";
import { Icon } from "@/registry/ui/icon";
import { TextControl } from "./text-control";

/* start and end are decorative (aria-hidden): the label carries the unit. Input fills them from
   leadingIcon, leadingText and trailingText. */
export function BoxSlots() {
  return (
    <div className="grid gap-24">
      <Field label="Phone number" required>
        <TextControl
          type="tel"
          name="phone"
          autoComplete="tel"
          start={
            <span aria-hidden="true" className="inline-flex shrink-0 text-icon-default">
              <Icon name="call" size={20} />
            </span>
          }
        />
      </Field>
      <Field label="Monthly salary in RWF" required>
        <TextControl
          name="salary"
          inputMode="numeric"
          defaultValue="350000"
          start={
            <span aria-hidden="true" className="shrink-0 whitespace-nowrap text-muted">
              RWF
            </span>
          }
        />
      </Field>
      <Field label="Employee contribution rate in %" required>
        <TextControl
          name="rate"
          inputMode="decimal"
          defaultValue="3"
          end={
            <span aria-hidden="true" className="shrink-0 whitespace-nowrap text-muted">
              %
            </span>
          }
        />
      </Field>
    </div>
  );
}
