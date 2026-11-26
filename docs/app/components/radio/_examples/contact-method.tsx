import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup } from "@/registry/ui/radio";

export function ContactMethod() {
  return (
    <RadioGroup legend="How should we contact you about your claim?" hint="We only contact you when there is news about your claim" name="contactMethod" required>
      <Radio value="sms" label="Text message (SMS)" description="To the phone number in your profile, ending 456" />
      <Radio value="call" label="Phone call" description="On working days, between 8:00 and 17:00" />
      <Radio
        value="email"
        label="Email"
        reveal={<Input label="Email address" hint="We will send a code to check it" type="email" name="contactEmail" autoComplete="email" spellCheck={false} required />}
      />
    </RadioGroup>
  );
}
