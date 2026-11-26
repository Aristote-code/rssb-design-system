import { Radio, RadioGroup } from "@/registry/ui/radio";

export function HeardAbout() {
  return (
    <RadioGroup legend="How did you hear about Ejo Heza?" name="heardAbout">
      <Radio value="radio" label="On the radio" />
      <Radio value="family" label="From a friend or family member" />
      <Radio value="agent" label="From an RSSB agent" />
      <Radio value="social" label="On social media" />
      <Radio value="other" label="Another way" />
    </RadioGroup>
  );
}
