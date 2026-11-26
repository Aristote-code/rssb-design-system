import { Button } from "@/registry/ui/button";

export default function PrimaryLeadingIcon() {
  return (
    <>
      <Button size="sm" leadingIcon="user-add">
        Add employee
      </Button>
      <Button leadingIcon="user-add">
        Add employee
      </Button>
      <Button size="lg" leadingIcon="user-add">
        Add employee
      </Button>
    </>
  );
}
