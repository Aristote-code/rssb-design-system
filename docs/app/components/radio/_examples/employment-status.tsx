import { Radio, RadioGroup } from "@/registry/ui/radio";

export function EmploymentStatus() {
  return (
    <RadioGroup legend="What is your employment status?" hint="Choose the one that describes most of your income" name="employmentStatus" required>
      <Radio value="employed" label="Employed" description="An employer pays you a salary and declares your contributions" />
      <Radio value="self-employed" label="Self-employed" description="You run your own business or work for yourself, and pay your own contributions" />
      <Radio value="retired" label="Retired" description="You have stopped working and receive, or have applied for, a pension" />
    </RadioGroup>
  );
}
