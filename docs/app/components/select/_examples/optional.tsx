import { Select, SelectItem } from "@/registry/ui/select";

export function Education() {
  return (
    <Select label="Highest level of education" placeholder="Select a level" name="education">
      <SelectItem value="none">No formal education</SelectItem>
      <SelectItem value="primary">Primary school</SelectItem>
      <SelectItem value="lower-secondary">Lower secondary school</SelectItem>
      <SelectItem value="upper-secondary">Upper secondary school</SelectItem>
      <SelectItem value="tvet">Technical or vocational certificate</SelectItem>
      <SelectItem value="diploma">Diploma</SelectItem>
      <SelectItem value="bachelor">Bachelor's degree</SelectItem>
      <SelectItem value="master">Master's degree</SelectItem>
      <SelectItem value="doctorate">Doctorate</SelectItem>
    </Select>
  );
}
