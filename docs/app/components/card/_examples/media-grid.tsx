import { Card, CardDescription, CardHeader, CardMedia, CardTitle } from "@/registry/ui/card";
import { Grid } from "@/registry/ui/grid";

/* A row of news: one link card per item, each picture the same ratio so the titles line up. */
export function NewsFromRssb() {
  return (
    <Grid as="ul" columns={3} aria-label="News from RSSB">
      <li className="grid">
        <Card as="article" media={<CardMedia src="/modal/evidence-scaffold.jpg" decorative />}>
          <CardHeader>
            <CardTitle href="#site-safety">Site safety checks start in January</CardTitle>
            <CardDescription>28 Nov 2026</CardDescription>
          </CardHeader>
        </Card>
      </li>
      <li className="grid">
        <Card as="article" media={<CardMedia src="/modal/evidence-ladder.jpg" decorative />}>
          <CardHeader>
            <CardTitle href="#ladders">Five checks before you climb a ladder</CardTitle>
            <CardDescription>14 Nov 2026</CardDescription>
          </CardHeader>
        </Card>
      </li>
      <li className="grid">
        <Card as="article" media={<CardMedia src="/modal/evidence-floor.jpg" decorative />}>
          <CardHeader>
            <CardTitle href="#wet-floors">Wet floors cause one fall in three</CardTitle>
            <CardDescription>2 Nov 2026</CardDescription>
          </CardHeader>
        </Card>
      </li>
    </Grid>
  );
}
