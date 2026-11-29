// Monthly declaration pattern checks, run by npm run test:components (or: -- --only monthly-declaration). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("monthly-declaration", { layout: "L5", title: "Monthly declaration" });
