// Single-task flow pattern checks, run by npm run test:components (or: -- --only single-task). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("single-task", { layout: "L5", title: "Single-task flow" });
