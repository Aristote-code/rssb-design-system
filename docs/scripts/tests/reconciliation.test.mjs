// Reconciliation pattern checks, run by npm run test:components (or: -- --only reconciliation). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("reconciliation", { layout: "L4", title: "Reconciliation" });
