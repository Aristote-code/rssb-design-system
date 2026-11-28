import { Select, SelectGroup, SelectItem, SelectSeparator } from "@/registry/ui/select";

export function DocumentType() {
  return (
    <Select label="Document type" required placeholder="Select a document type" name="documentType">
      <SelectGroup label="Identity">
        <SelectItem value="national-id">National ID</SelectItem>
        <SelectItem value="passport">Passport</SelectItem>
        <SelectItem value="refugee-id">Refugee identity card</SelectItem>
      </SelectGroup>
      <SelectSeparator />
      <SelectGroup label="Civil status">
        <SelectItem value="birth-certificate">Birth certificate</SelectItem>
        <SelectItem value="marriage-certificate">Marriage certificate</SelectItem>
        <SelectItem value="death-certificate">Death certificate</SelectItem>
      </SelectGroup>
      <SelectSeparator />
      <SelectGroup label="Medical">
        <SelectItem value="medical-report">Medical report</SelectItem>
        <SelectItem value="discharge-note">Hospital discharge note</SelectItem>
      </SelectGroup>
      <SelectSeparator />
      <SelectGroup label="Employment">
        <SelectItem value="contract">Employment contract</SelectItem>
        <SelectItem value="payslip">Payslip</SelectItem>
        <SelectItem value="termination-letter">Termination letter</SelectItem>
      </SelectGroup>
    </Select>
  );
}
