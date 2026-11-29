// Task list hub pattern checks, run by npm run test:components (or: -- --only task-list-hub). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("task-list-hub", { layout: "L5", title: "Task list hub" });
