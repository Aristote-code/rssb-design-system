// First run and empty pattern checks, run by npm run test:components (or: -- --only first-run). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("first-run", { layout: "L8", title: "First run and empty" });
