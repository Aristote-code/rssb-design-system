import { Radio, RadioGroup } from "@/registry/ui/radio";

export function LetterLanguage() {
  return (
    <RadioGroup legend="Which language should we write to you in?" name="letterLanguage" defaultValue="rw" required>
      <Radio value="rw" label="Kinyarwanda" lang="rw" />
      <Radio value="en" label="English" lang="en" />
      <Radio value="fr" label="French" lang="fr" />
    </RadioGroup>
  );
}
