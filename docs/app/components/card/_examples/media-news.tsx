import { Card, CardDescription, CardHeader, CardMedia, CardTitle } from "@/registry/ui/card";

/* News with a picture: a link card, the picture at the top (16:9). The picture says nothing the
   title does not, so it is decorative; the whole card is the one link. */
export function SiteSafetyNews() {
  return (
    <Card as="article" media={<CardMedia src="/modal/evidence-scaffold.jpg" decorative />}>
      <CardHeader eyebrow="News">
        <CardTitle href="#site-safety">Site safety checks start in January</CardTitle>
        <CardDescription>Inspectors will visit building sites in Kigali to check scaffolding and ladders.</CardDescription>
      </CardHeader>
    </Card>
  );
}
