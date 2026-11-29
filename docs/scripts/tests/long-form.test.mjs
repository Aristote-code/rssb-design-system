// Long form pattern checks, run by npm run test:components (or: -- --only long-form). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("long-form", { layout: "L5", title: "Long form" });
