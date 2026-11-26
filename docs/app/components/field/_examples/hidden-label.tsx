import { Field } from "@/registry/ui/field";
import { Icon } from "@/registry/ui/icon";
import { TextControl } from "./text-control";

/* How SearchField names its box: the label stays for screen readers, and the magnifier and the
   placeholder show the purpose. hideLabel is for SearchField and OtpInput only, never for Input. */
export function SearchMembers() {
  return (
    <Field label="Search members" hideLabel hideNecessity>
      <TextControl
        name="q"
        placeholder="Member ID or name"
        autoComplete="off"
        spellCheck={false}
        start={
          <span aria-hidden="true" className="inline-flex shrink-0 text-icon-default">
            <Icon name="search-normal" size={20} />
          </span>
        }
      />
    </Field>
  );
}
