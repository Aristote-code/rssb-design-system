import { Button } from "@/registry/ui/button";
import { Divider } from "@/registry/ui/divider";

export function SignInOptions() {
  return (
    <div className="grid gap-16">
      <Button className="w-full">Sign in with your phone number</Button>
      <Divider label="or" />
      <Button variant="outline" className="w-full" leadingIcon="personalcard">
        Sign in with your national ID
      </Button>
    </div>
  );
}
