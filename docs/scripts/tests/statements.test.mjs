// Statements and reports pattern checks, run by npm run test:components (or: -- --only statements). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("statements", { layout: "L2", title: "Statements and reports" });
