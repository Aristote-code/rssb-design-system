import { AvatarGroup } from "@/registry/ui/avatar-group";
import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";

export function DependantsCard() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Dependants</CardTitle>
        <CardDescription>Covered by your medical insurance</CardDescription>
      </CardHeader>
      <AvatarGroup
        size="md"
        label="Dependants"
        people={[{ name: "Uwamahoro Marie" }, { name: "Ishimwe Kevin" }, { name: "Iradukunda Ange" }, { name: "Gisubizo Brian" }, { name: "Keza Divine" }]}
      />
      <CardFooter>
        <Button variant="link" size="sm">
          Manage dependants
        </Button>
      </CardFooter>
    </Card>
  );
}
