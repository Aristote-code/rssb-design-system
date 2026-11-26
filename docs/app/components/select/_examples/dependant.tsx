import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Select, SelectItem } from "@/registry/ui/select";

export function AddDependant() {
  return (
    <form noValidate className="grid gap-24">
      <Input label="Full name of the dependant" required name="dependantName" autoComplete="off" />
      <Select
        label="Relationship to you"
        hint="We may ask for a birth or marriage certificate"
        required
        placeholder="Select a relationship"
        name="relationship"
      >
        {/* Closest first, the order people expect: not alphabetical. */}
        <SelectItem value="spouse">Spouse</SelectItem>
        <SelectItem value="child">Child</SelectItem>
        <SelectItem value="adopted-child">Adopted child</SelectItem>
        <SelectItem value="stepchild">Stepchild</SelectItem>
        <SelectItem value="child-in-care">Child in your legal care</SelectItem>
        <SelectItem value="grandchild">Grandchild</SelectItem>
        <SelectItem value="parent">Parent</SelectItem>
        <SelectItem value="sibling">Brother or sister</SelectItem>
      </Select>
      <div className="flex flex-wrap gap-8">
        <Button type="submit" leadingIcon="user-add">
          Add dependant
        </Button>
      </div>
    </form>
  );
}
