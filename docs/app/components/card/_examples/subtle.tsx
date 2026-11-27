import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

export function EmployerAccount() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Inyange Industries Ltd</CardTitle>
        <CardDescription>Employer number 1002 3456</CardDescription>
      </CardHeader>
      <Card variant="subtle" padding="md">
        <dl className="m-0 grid gap-8">
          <div className="flex flex-wrap justify-between gap-x-16">
            <dt className="text-caption-regular text-secondary">Registered employees</dt>
            <dd className="m-0 text-caption-medium text-primary">128</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-16">
            <dt className="text-caption-regular text-secondary">Last declaration</dt>
            <dd className="m-0 text-caption-medium text-primary">October 2026</dd>
          </div>
        </dl>
      </Card>
    </Card>
  );
}
