// Dashboard pattern checks, run by npm run test:components (or: -- --only dashboard). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("dashboard", { layout: "L6", title: "Dashboard" });
