// Review and decide pattern checks, run by npm run test:components (or: -- --only review-and-decide). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("review-and-decide", { layout: "L4", title: "Review and decide" });
