import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { Grid } from "@/registry/ui/grid";
import { Link } from "@/registry/ui/link";

const services = [
  { title: "Pay contributions", text: "Declare and pay for your employees each month.", href: "#pay" },
  { title: "Report an injury", text: "Tell us about an accident at work within 48 hours.", href: "#injury" },
  { title: "Add an employee", text: "Register someone who has just joined.", href: "#employee" },
];

export function EmployerServices() {
  return (
    <Grid columns={3} gap={24}>
      {services.map((s) => (
        <Card key={s.title}>
          <CardHeader>
            <CardTitle as="h3" size="md">{s.title}</CardTitle>
            <CardDescription>{s.text}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Link variant="standalone" size="sm" arrow="forward" href={s.href}>
              Start
            </Link>
          </CardFooter>
        </Card>
      ))}
    </Grid>
  );
}
