// List page pattern checks, run by npm run test:components (or: -- --only list-page). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("list-page", { layout: "L2", title: "List page" });
