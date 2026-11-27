import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

/* as="section": a region of the page, named by its title (aria-labelledby), so screen reader users can jump to it. */
export function ContactDetails() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Contact details</CardTitle>
        <CardDescription>We send reminders and letters here</CardDescription>
      </CardHeader>
      <dl className="m-0 grid gap-8">
        <div className="flex flex-wrap justify-between gap-x-16">
          <dt className="text-caption-regular text-secondary">Phone</dt>
          <dd className="m-0 text-caption-medium text-primary">078 812 3456</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-16">
          <dt className="text-caption-regular text-secondary">District</dt>
          <dd className="m-0 text-caption-medium text-primary">Gasabo</dd>
        </div>
      </dl>
    </Card>
  );
}
