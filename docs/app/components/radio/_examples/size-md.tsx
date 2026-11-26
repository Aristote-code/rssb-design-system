import { Radio, RadioGroup } from "@/registry/ui/radio";

export function TimeWithEmployer() {
  return (
    <RadioGroup legend="How long have you worked for this employer?" name="timeWithEmployer" required>
      <Radio value="under-1" label="Less than 1 year" />
      <Radio value="1-5" label="1 to 5 years" />
      <Radio value="over-5" label="More than 5 years" />
    </RadioGroup>
  );
}
