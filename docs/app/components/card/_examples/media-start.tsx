import { Card, CardDescription, CardHeader, CardMedia, CardTitle } from "@/registry/ui/card";

/* A service with a recognisable thing: the picture at the start (4:3) from 640, on top below it.
   Here the picture shows something the words do not, so it has alt text. */
export function ReportAnAccident() {
  return (
    <Card media={<CardMedia src="/modal/evidence-ladder.jpg" ratio="4:3" alt="A ladder against a wall on a building site" />} mediaPosition="start">
      <CardHeader eyebrow="Occupational hazards">
        <CardTitle href="#report-accident">Report an accident at work</CardTitle>
        <CardDescription>Tell us within 8 days: what happened, where, and who was hurt. We pay medical costs and lost days.</CardDescription>
      </CardHeader>
    </Card>
  );
}
