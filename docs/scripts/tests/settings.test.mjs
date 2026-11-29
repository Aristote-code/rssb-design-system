// Settings pattern checks, run by npm run test:components (or: -- --only settings). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("settings", { layout: "L7", title: "Settings" });
